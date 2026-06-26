import { create } from 'zustand';
import { db } from '../db/db';
import { UserArtwork, UserProgress } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';

interface ColoringState {
  currentArtwork: UserArtwork | null;
  history: Record<string, string>[]; // Stack of colors object
  historyIndex: number;
  selectedColor: string;
  zoomLevel: number;
  isOffline: boolean;
  
  // Actions
  setColor: (color: string) => void;
  loadArtwork: (mandalaId: string, userId: string) => Promise<void>;
  applyColor: (pathId: string) => void;
  undo: () => void;
  redo: () => void;
  saveProgress: () => Promise<void>;
  markCompleted: () => Promise<void>;
  setOffline: (status: boolean) => void;
}

export const useColoringStore = create<ColoringState>((set, get) => ({
  currentArtwork: null,
  history: [],
  historyIndex: -1,
  selectedColor: '#ef4444', // Default red
  zoomLevel: 1,
  isOffline: !navigator.onLine,

  setColor: (color) => set({ selectedColor: color }),

  setOffline: (status) => set({ isOffline: status }),

  loadArtwork: async (mandalaId, userId) => {
    // Try to find existing artwork
    let artwork = await db.artworks.where({ mandalaId, userId }).first();
    
    if (!artwork) {
      artwork = {
        id: uuidv4(),
        userId,
        mandalaId,
        colors: {},
        completed: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        synced: false
      };
      await db.artworks.add(artwork);
    }

    set({ 
      currentArtwork: artwork,
      history: [artwork.colors],
      historyIndex: 0
    });
  },

  applyColor: (pathId) => {
    const { currentArtwork, history, historyIndex, selectedColor } = get();
    if (!currentArtwork) return;

    const newColors = { ...currentArtwork.colors, [pathId]: selectedColor };
    
    // Slice history if we are not at the end (after undo)
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newColors);

    const updatedArtwork = { ...currentArtwork, colors: newColors, updatedAt: Date.now(), synced: false };

    set({
      currentArtwork: updatedArtwork,
      history: newHistory,
      historyIndex: newHistory.length - 1
    });

    // Debounced save would be better, but saving to dexie is fast
    db.artworks.put(updatedArtwork);
  },

  undo: () => {
    const { historyIndex, history, currentArtwork } = get();
    if (historyIndex > 0 && currentArtwork) {
      const newIndex = historyIndex - 1;
      const newColors = history[newIndex];
      const updatedArtwork = { ...currentArtwork, colors: newColors, updatedAt: Date.now(), synced: false };
      
      set({
        currentArtwork: updatedArtwork,
        historyIndex: newIndex
      });
      db.artworks.put(updatedArtwork);
    }
  },

  redo: () => {
    const { historyIndex, history, currentArtwork } = get();
    if (historyIndex < history.length - 1 && currentArtwork) {
      const newIndex = historyIndex + 1;
      const newColors = history[newIndex];
      const updatedArtwork = { ...currentArtwork, colors: newColors, updatedAt: Date.now(), synced: false };
      
      set({
        currentArtwork: updatedArtwork,
        historyIndex: newIndex
      });
      db.artworks.put(updatedArtwork);
    }
  },

  saveProgress: async () => {
    const { currentArtwork } = get();
    if (currentArtwork) {
      await db.artworks.put({ ...currentArtwork, updatedAt: Date.now(), synced: false });
    }
  },

  markCompleted: async () => {
    const { currentArtwork } = get();
    if (currentArtwork) {
      const updatedArtwork = { ...currentArtwork, completed: true, updatedAt: Date.now(), synced: false };
      set({ currentArtwork: updatedArtwork });
      await db.artworks.put(updatedArtwork);
      
      // Update progress
      const today = format(new Date(), 'yyyy-MM-dd');
      let progress = await db.progress.get(currentArtwork.userId);
      if (!progress) {
        progress = {
          userId: currentArtwork.userId,
          totalCompleted: 1,
          currentStreak: 1,
          lastActivity: Date.now(),
          dailyChallengeCompleted: false // To be set by challenge logic
        };
      } else {
        const lastActivityDate = format(new Date(progress.lastActivity), 'yyyy-MM-dd');
        let newStreak = progress.currentStreak;
        
        // Simple streak logic
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = format(yesterday, 'yyyy-MM-dd');

        if (lastActivityDate === yesterdayStr) {
          newStreak++;
        } else if (lastActivityDate !== today) {
          newStreak = 1;
        }

        progress = {
          ...progress,
          totalCompleted: progress.totalCompleted + 1,
          currentStreak: newStreak,
          lastActivity: Date.now()
        };
      }
      await db.progress.put(progress);
    }
  }
}));
