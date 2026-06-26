import Dexie, { Table } from "dexie";
import { UserArtwork, UserProgress } from "../types";

export class MandalaDatabase extends Dexie {
  artworks!: Table<UserArtwork, string>;
  progress!: Table<UserProgress, string>;

  constructor() {
    super("MandalaDB");
    this.version(1).stores({
      artworks: "id, userId, mandalaId, completed, updatedAt, synced",
      progress: "userId, lastActivity",
    });
  }
}

export const db = new MandalaDatabase();
