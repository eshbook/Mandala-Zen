import { firestore } from "./config";
import { collection, doc, setDoc, getDocs, getDoc } from "firebase/firestore";
import { db } from "../db/db";

export const syncToCloud = async (userId: string) => {
  if (!navigator.onLine) return;

  try {
    // Sync unsynced artworks
    const unsyncedArtworks = await db.artworks
      .where({ synced: false })
      .toArray();

    for (const artwork of unsyncedArtworks) {
      const docRef = doc(firestore, `users/${userId}/artworks`, artwork.id);
      await setDoc(docRef, {
        ...artwork,
        synced: true,
      });
      // Mark as synced locally
      await db.artworks.update(artwork.id, { synced: true });
    }

    // Sync progress
    const progress = await db.progress.get(userId);
    if (progress) {
      const progressRef = doc(firestore, `users/${userId}/stats`, "progress");
      await setDoc(progressRef, progress);
    }
  } catch (err) {
    console.error("Failed to sync to cloud", err);
  }
};

export const syncFromCloud = async (userId: string) => {
  if (!navigator.onLine) return;

  try {
    // Fetch artworks
    const artworksRef = collection(firestore, `users/${userId}/artworks`);
    const snapshot = await getDocs(artworksRef);

    for (const docSnapshot of snapshot.docs) {
      const cloudArt = docSnapshot.data() as any;
      const localArt = await db.artworks.get(cloudArt.id);

      // Basic conflict resolution: newest wins
      if (!localArt || cloudArt.updatedAt > localArt.updatedAt) {
        await db.artworks.put({
          ...cloudArt,
          synced: true,
        });
      }
    }

    // Fetch progress
    const progressRef = doc(firestore, `users/${userId}/stats`, "progress");
    const progressSnap = await getDoc(progressRef);
    if (progressSnap.exists()) {
      const cloudProgress = progressSnap.data() as any;
      const localProgress = await db.progress.get(userId);
      if (
        !localProgress ||
        cloudProgress.lastActivity > localProgress.lastActivity
      ) {
        await db.progress.put(cloudProgress);
      }
    }
  } catch (err) {
    console.error("Failed to sync from cloud", err);
  }
};
