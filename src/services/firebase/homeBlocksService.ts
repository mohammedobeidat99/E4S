/**
 * @file homeBlocksService.ts
 * Firestore backed Home Page Section & Block Engine.
 * Supports dynamic re-ordering, visibility toggling, inline editing, and draft/publish workflows.
 */

import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  writeBatch,
  query,
  orderBy,
} from "firebase/firestore";
import { getFirebaseFirestore } from "./app";
import { HomeBlock, DEFAULT_HOME_BLOCKS } from "@/contracts/cms";

const COLLECTION_NAME = "home_blocks";
const LOCAL_STORAGE_KEY = "e4s_cms_home_blocks_cache";

export class HomeBlocksService {
  /**
   * Retrieves all home blocks ordered by `order asc`.
   * Falls back to localStorage cache or `DEFAULT_HOME_BLOCKS` if Firestore is not available.
   */
  async getBlocks(): Promise<HomeBlock[]> {
    try {
      const db = getFirebaseFirestore();
      if (!db) {
        return this.getCachedOrDefault();
      }

      const blocksRef = collection(db, COLLECTION_NAME);
      const q = query(blocksRef, orderBy("order", "asc"));
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        // If Firestore is empty, seed defaults in the background and return defaults
        this.seedDefaultBlocks().catch(() => {});
        return DEFAULT_HOME_BLOCKS;
      }

      const blocks: HomeBlock[] = [];
      snapshot.forEach((d) => {
        blocks.push(d.data() as HomeBlock);
      });

      this.cacheBlocksLocally(blocks);
      return blocks;
    } catch (err) {
      console.warn("HomeBlocksService.getBlocks fallback:", err);
      return this.getCachedOrDefault();
    }
  }

  /**
   * Updates an individual block's metadata, titles, or visibility.
   */
  async updateBlock(id: string, updates: Partial<HomeBlock>): Promise<void> {
    const db = getFirebaseFirestore();
    const payload = {
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    if (db) {
      const blockRef = doc(db, COLLECTION_NAME, id);
      await setDoc(blockRef, payload, { merge: true });
    }

    // Also update local cache
    const current = this.getCachedOrDefault();
    const idx = current.findIndex((b) => b.id === id);
    if (idx !== -1) {
      current[idx] = { ...current[idx], ...payload };
      this.cacheBlocksLocally(current);
    }
  }

  /**
   * Reorders all blocks given an array of block IDs in their new sequence.
   */
  async reorderBlocks(orderedIds: string[]): Promise<void> {
    const db = getFirebaseFirestore();
    const current = this.getCachedOrDefault();
    const updatedMap = new Map<string, HomeBlock>();

    orderedIds.forEach((id, index) => {
      const existing = current.find((b) => b.id === id);
      if (existing) {
        updatedMap.set(id, {
          ...existing,
          order: index + 1,
          updatedAt: new Date().toISOString(),
        });
      }
    });

    const newBlocks = Array.from(updatedMap.values());
    this.cacheBlocksLocally(newBlocks);

    if (db) {
      const batch = writeBatch(db);
      newBlocks.forEach((block) => {
        const ref = doc(db, COLLECTION_NAME, block.id);
        batch.set(ref, block, { merge: true });
      });
      await batch.commit();
    }
  }

  /**
   * Toggles the visibility (enable / disable) of a specific home block.
   */
  async toggleBlock(id: string, isEnabled: boolean): Promise<void> {
    await this.updateBlock(id, { isEnabled });
  }

  /**
   * Seeds all Section A default blocks into Firestore.
   */
  async seedDefaultBlocks(): Promise<void> {
    const db = getFirebaseFirestore();
    if (!db) return;

    try {
      const batch = writeBatch(db);
      DEFAULT_HOME_BLOCKS.forEach((block) => {
        const ref = doc(db, COLLECTION_NAME, block.id);
        batch.set(ref, block, { merge: true });
      });
      await batch.commit();
      this.cacheBlocksLocally(DEFAULT_HOME_BLOCKS);
    } catch (e) {
      console.warn("seedDefaultBlocks warning:", e);
    }
  }

  private cacheBlocksLocally(blocks: HomeBlock[]) {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(blocks));
        window.dispatchEvent(new CustomEvent("e4s_cms_blocks_updated", { detail: blocks }));
      } catch {}
    }
  }

  private getCachedOrDefault(): HomeBlock[] {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed.sort((a, b) => a.order - b.order);
          }
        }
      } catch {}
    }
    return DEFAULT_HOME_BLOCKS;
  }
}

export const homeBlocksService = new HomeBlocksService();
