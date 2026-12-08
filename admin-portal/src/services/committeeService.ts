import { isFirebaseConfigured, getFirebaseFirestore } from "./firebase/app";
import { storageService } from "./storageService";
import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
} from "firebase/firestore";

export type CommitteeSection =
  | "founder_executive_sponsor"
  | "conference_chairs"
  | "steering_committee";

export interface CommitteeMember {
  id: string;
  section: CommitteeSection;
  name: string;
  roleTitle: string;
  affiliation: string;
  country?: string;
  bio?: string;
  photoUrl?: string;
  email?: string;
  linkedinUrl?: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export type CreateCommitteeMemberInput = Omit<
  CommitteeMember,
  "id" | "createdAt" | "updatedAt"
>;

export type UpdateCommitteeMemberInput = Partial<CreateCommitteeMemberInput>;

const COLLECTION_NAME = "committee_members";
const STORAGE_KEY = "e4s_committee_members_v1";

function cleanForFirestore(obj: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) result[k] = v;
  }
  return result;
}

function getLocalMembers(): CommitteeMember[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalMembers(list: CommitteeMember[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {}
}

function sortMembers(list: CommitteeMember[]): CommitteeMember[] {
  return [...list].sort((a, b) => {
    const orderDiff = (a.order || 999) - (b.order || 999);
    if (orderDiff !== 0) return orderDiff;
    return (a.name || "").localeCompare(b.name || "");
  });
}

class CommitteeService {
  async getAll(): Promise<CommitteeMember[]> {
    if (isFirebaseConfigured()) {
      const db = getFirebaseFirestore();
      if (db) {
        try {
          const snap = await getDocs(collection(db, COLLECTION_NAME));
          const list = sortMembers(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<CommitteeMember, "id">),
            }))
          );
          saveLocalMembers(list);
          return list;
        } catch (err) {
          console.error("CommitteeService.getAll error:", err);
        }
      }
    }
    return sortMembers(getLocalMembers());
  }

  subscribe(callback: (members: CommitteeMember[]) => void): () => void {
    let unsub: (() => void) | null = null;

    if (isFirebaseConfigured()) {
      const db = getFirebaseFirestore();
      if (db) {
        unsub = onSnapshot(
          collection(db, COLLECTION_NAME),
          (snap) => {
            const list = sortMembers(
              snap.docs.map((d) => ({
                id: d.id,
                ...(d.data() as Omit<CommitteeMember, "id">),
              }))
            );
            saveLocalMembers(list);
            callback(list);
          },
          (err) => {
            console.error("CommitteeService.subscribe error:", err);
            callback(sortMembers(getLocalMembers()));
          }
        );
        return () => {
          if (unsub) unsub();
        };
      }
    }

    callback(sortMembers(getLocalMembers()));
    return () => {};
  }

  async create(input: CreateCommitteeMemberInput): Promise<CommitteeMember> {
    const now = new Date().toISOString();
    const id = `cm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const member: CommitteeMember = {
      ...input,
      id,
      order: Number(input.order) || 1,
      createdAt: now,
      updatedAt: now,
    };

    if (isFirebaseConfigured()) {
      const db = getFirebaseFirestore();
      if (db) {
        await setDoc(doc(db, COLLECTION_NAME, id), cleanForFirestore(member));
      }
    }

    const updated = sortMembers([...getLocalMembers(), member]);
    saveLocalMembers(updated);
    return member;
  }

  async update(
    id: string,
    input: UpdateCommitteeMemberInput
  ): Promise<CommitteeMember> {
    const now = new Date().toISOString();
    const current = getLocalMembers();
    const existing = current.find((m) => m.id === id);
    const updatedMember: CommitteeMember = {
      id,
      section: input.section || existing?.section || "conference_chairs",
      name: input.name ?? existing?.name ?? "",
      roleTitle: input.roleTitle ?? existing?.roleTitle ?? "",
      affiliation: input.affiliation ?? existing?.affiliation ?? "",
      country: input.country ?? existing?.country ?? "",
      bio: input.bio ?? existing?.bio ?? "",
      photoUrl: input.photoUrl ?? existing?.photoUrl ?? "",
      email: input.email ?? existing?.email ?? "",
      linkedinUrl: input.linkedinUrl ?? existing?.linkedinUrl ?? "",
      order: Number(input.order ?? existing?.order ?? 1),
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };

    if (isFirebaseConfigured()) {
      const db = getFirebaseFirestore();
      if (db) {
        await updateDoc(
          doc(db, COLLECTION_NAME, id),
          cleanForFirestore(updatedMember) as any
        );
      }
    }

    const nextList = sortMembers(
      current.some((m) => m.id === id)
        ? current.map((m) => (m.id === id ? updatedMember : m))
        : [...current, updatedMember]
    );
    saveLocalMembers(nextList);
    return updatedMember;
  }

  async remove(id: string): Promise<void> {
    if (isFirebaseConfigured()) {
      const db = getFirebaseFirestore();
      if (db) {
        await deleteDoc(doc(db, COLLECTION_NAME, id));
      }
    }
    const filtered = getLocalMembers().filter((m) => m.id !== id);
    saveLocalMembers(filtered);
  }

  async uploadPhoto(file: File): Promise<string> {
    const res = await storageService.uploadFile(file, "committee", {
      maxSizeMb: 5,
      allowedTypes: ["image/jpeg", "image/png", "image/webp", "image/jpg"],
    });
    return res.fileUrl;
  }
}

export const committeeService = new CommitteeService();
