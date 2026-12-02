import { PartnerHotel, HotelSectionSettings, CreateHotelInput, UpdateHotelInput } from "@/types/hotel";
import { isFirebaseConfigured, getFirebaseFirestore } from "./firebase/app";
import { storageService } from "./storageService";
import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
} from "firebase/firestore";

const STORAGE_KEY_HOTELS = "e4s_partner_hotels";
const STORAGE_KEY_HOTEL_SETTINGS = "e4s_hotel_section_settings";

export const DEFAULT_HOTEL_SETTINGS: HotelSectionSettings = {
  sectionTitleEn: "Partner Accommodation & Special Delegate Rates",
  sectionTitleAr: "الفنادق الشريكة وأسعار الإقامة المخفضة",
  isVisible: true,
  updatedAt: "2026-11-01T00:00:00.000Z",
};

export const INITIAL_HOTELS: PartnerHotel[] = [
  {
    id: "htl-proximity",
    nameEn: "Proximity Hotel (LEED Platinum Sustainable)",
    nameAr: "فندق بروكسيميتي (مستدام بمعيار LEED البلاتيني)",
    starsEn: "4-Star Eco-Pioneer",
    starsAr: "4 نجوم - رائد بيئي مستدام",
    distanceEn: "8 mins from venue",
    distanceAr: "8 دقائق عن موقع المؤتمر",
    rateEn: "Special Delegate Rate: $175 / night",
    rateAr: "سعر تفضيلي للمشاركين: 175$ / الليلة",
    promoCode: "E4S2027",
    bookingUrl: "https://proximityhotel.com",
    order: 1,
    isPublished: true,
    createdAt: "2026-11-01T00:00:00.000Z",
    updatedAt: "2026-11-01T00:00:00.000Z",
  },
  {
    id: "htl-marriott",
    nameEn: "Greensboro Marriott Downtown",
    nameAr: "ماريوت وسط مدينة غرينزبورو",
    starsEn: "4-Star Executive Conference Center",
    starsAr: "4 نجوم - مركز مؤتمرات تنفيذي",
    distanceEn: "5 mins to university main auditorium",
    distanceAr: "5 دقائق عن المدرج الرئيسي للجامعة",
    rateEn: "Special Delegate Rate: $160 / night",
    rateAr: "سعر تفضيلي للمشاركين: 160$ / الليلة",
    promoCode: "E4S2027",
    bookingUrl: "https://www.marriott.com",
    order: 2,
    isPublished: true,
    createdAt: "2026-11-01T00:00:00.000Z",
    updatedAt: "2026-11-01T00:00:00.000Z",
  },
  {
    id: "htl-ohenry",
    nameEn: "The O.Henry Hotel Greensboro",
    nameAr: "فندق أو. هنري غرينزبورو",
    starsEn: "5-Star Classic Boutique",
    starsAr: "5 نجوم - بوتيك كلاسيكي فاخر",
    distanceEn: "10 mins drive to NC A&T campus",
    distanceAr: "10 دقائق بالسيارة عن حرم الجامعة",
    rateEn: "Special Delegate Rate: $185 / night",
    rateAr: "سعر تفضيلي للمشاركين: 185$ / الليلة",
    promoCode: "E4S2027",
    bookingUrl: "https://ohenryhotel.com",
    order: 3,
    isPublished: true,
    createdAt: "2026-11-01T00:00:00.000Z",
    updatedAt: "2026-11-01T00:00:00.000Z",
  },
];

function cleanForFirestore(obj: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [key, val] of Object.entries(obj)) {
    if (val !== undefined) {
      result[key] = val;
    }
  }
  return result;
}

function getStoredLocalHotels(): PartnerHotel[] {
  if (typeof window === "undefined") return INITIAL_HOTELS;
  const raw = localStorage.getItem(STORAGE_KEY_HOTELS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY_HOTELS, JSON.stringify(INITIAL_HOTELS));
    return INITIAL_HOTELS;
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_HOTELS;
  } catch {
    return INITIAL_HOTELS;
  }
}

function saveStoredLocalHotels(hotels: PartnerHotel[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY_HOTELS, JSON.stringify(hotels));
}

function getStoredLocalSettings(): HotelSectionSettings {
  if (typeof window === "undefined") return DEFAULT_HOTEL_SETTINGS;
  const raw = localStorage.getItem(STORAGE_KEY_HOTEL_SETTINGS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY_HOTEL_SETTINGS, JSON.stringify(DEFAULT_HOTEL_SETTINGS));
    return DEFAULT_HOTEL_SETTINGS;
  }
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? { ...DEFAULT_HOTEL_SETTINGS, ...parsed } : DEFAULT_HOTEL_SETTINGS;
  } catch {
    return DEFAULT_HOTEL_SETTINGS;
  }
}

function saveStoredLocalSettings(settings: HotelSectionSettings) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY_HOTEL_SETTINGS, JSON.stringify(settings));
}

function notifyHotelsUpdated(hotels: PartnerHotel[], settings?: HotelSectionSettings) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("e4s_hotels_updated", {
        detail: { hotels, settings: settings || getStoredLocalSettings() },
      })
    );
  }
}

class HotelService {
  private memoryCache: PartnerHotel[] | null = null;
  private settingsCache: HotelSectionSettings | null = null;
  private isSeeded = false;

  async getSectionSettings(): Promise<HotelSectionSettings> {
    if (this.settingsCache) return this.settingsCache;

    if (isFirebaseConfigured()) {
      try {
        const db = getFirebaseFirestore();
        if (db) {
          const docSnap = await getDoc(doc(db, "configs", "hotel_section"));
          if (docSnap.exists()) {
            const data = docSnap.data() as HotelSectionSettings;
            const merged = { ...DEFAULT_HOTEL_SETTINGS, ...data };
            this.settingsCache = merged;
            saveStoredLocalSettings(merged);
            return merged;
          } else {
            await setDoc(doc(db, "configs", "hotel_section"), cleanForFirestore(DEFAULT_HOTEL_SETTINGS));
            this.settingsCache = DEFAULT_HOTEL_SETTINGS;
            saveStoredLocalSettings(DEFAULT_HOTEL_SETTINGS);
            return DEFAULT_HOTEL_SETTINGS;
          }
        }
      } catch (err) {
        console.warn("Firestore hotel settings fetch failed, using local:", err);
      }
    }

    const local = getStoredLocalSettings();
    this.settingsCache = local;
    return local;
  }

  async updateSectionSettings(updated: Partial<HotelSectionSettings>): Promise<HotelSectionSettings> {
    const current = await this.getSectionSettings();
    const now = new Date().toISOString();
    const merged: HotelSectionSettings = {
      ...current,
      ...updated,
      updatedAt: now,
    };

    if (isFirebaseConfigured()) {
      const db = getFirebaseFirestore();
      if (db) {
        try {
          await setDoc(doc(db, "configs", "hotel_section"), cleanForFirestore(merged));
        } catch (err) {
          console.error("Firestore updateSectionSettings error:", err);
          throw err;
        }
      }
    }

    saveStoredLocalSettings(merged);
    this.settingsCache = merged;
    const currentHotels = await this.getHotels();
    notifyHotelsUpdated(currentHotels, merged);

    return merged;
  }

  async getHotels(): Promise<PartnerHotel[]> {
    if (isFirebaseConfigured()) {
      try {
        const db = getFirebaseFirestore();
        if (db) {
          const colRef = collection(db, "partner_hotels");
          const snap = await getDocs(colRef);
          if (!snap.empty) {
            const map = new Map<string, PartnerHotel>();
            for (const d of snap.docs) {
              map.set(d.id, {
                id: d.id,
                ...(d.data() as Omit<PartnerHotel, "id">),
              });
            }
            const list = Array.from(map.values());
            list.sort((a, b) => (a.order || 999) - (b.order || 999));
            this.memoryCache = list;
            saveStoredLocalHotels(list);
            return list;
          } else if (!this.isSeeded) {
            this.isSeeded = true;
            for (const htl of INITIAL_HOTELS) {
              await setDoc(doc(db, "partner_hotels", htl.id), cleanForFirestore(htl));
            }
            this.memoryCache = INITIAL_HOTELS;
            saveStoredLocalHotels(INITIAL_HOTELS);
            return INITIAL_HOTELS;
          }
        }
      } catch (err) {
        console.warn("Firestore partner hotels fetch failed, using local:", err);
      }
    }

    const local = getStoredLocalHotels();
    local.sort((a, b) => (a.order || 999) - (b.order || 999));
    this.memoryCache = local;
    return local;
  }

  async createHotel(input: CreateHotelInput): Promise<PartnerHotel> {
    const now = new Date().toISOString();
    const id = `htl-${Date.now().toString(36)}`;
    const newHotel: PartnerHotel = {
      ...input,
      id,
      order: input.order ?? 10,
      isPublished: input.isPublished ?? true,
      createdAt: now,
      updatedAt: now,
    };

    if (isFirebaseConfigured()) {
      const db = getFirebaseFirestore();
      if (db) {
        try {
          await setDoc(doc(db, "partner_hotels", id), cleanForFirestore(newHotel));
        } catch (err) {
          console.error("Firestore createHotel error:", err);
          throw err;
        }
      }
    }

    const current = getStoredLocalHotels();
    const filtered = current.filter((h) => h.id !== id);
    const updated = [...filtered, newHotel];
    updated.sort((a, b) => (a.order || 999) - (b.order || 999));
    saveStoredLocalHotels(updated);
    this.memoryCache = updated;
    notifyHotelsUpdated(updated, this.settingsCache || getStoredLocalSettings());

    return newHotel;
  }

  async updateHotel(id: string, input: UpdateHotelInput): Promise<PartnerHotel> {
    const current = await this.getHotels();
    const existingIndex = current.findIndex((h) => h.id === id);
    if (existingIndex === -1) {
      throw new Error(`Hotel with ID ${id} not found.`);
    }

    const now = new Date().toISOString();
    const updatedHotel: PartnerHotel = {
      ...current[existingIndex],
      ...input,
      updatedAt: now,
    };

    if (isFirebaseConfigured()) {
      const db = getFirebaseFirestore();
      if (db) {
        try {
          await updateDoc(doc(db, "partner_hotels", id), cleanForFirestore(updatedHotel) as any);
        } catch (err) {
          console.error("Firestore updateHotel error:", err);
          throw err;
        }
      }
    }

    const updatedList = [...current];
    updatedList[existingIndex] = updatedHotel;
    updatedList.sort((a, b) => (a.order || 999) - (b.order || 999));
    saveStoredLocalHotels(updatedList);
    this.memoryCache = updatedList;
    notifyHotelsUpdated(updatedList, this.settingsCache || getStoredLocalSettings());

    return updatedHotel;
  }

  async deleteHotel(id: string): Promise<boolean> {
    if (isFirebaseConfigured()) {
      const db = getFirebaseFirestore();
      if (db) {
        try {
          await deleteDoc(doc(db, "partner_hotels", id));
        } catch (err) {
          console.error("Firestore deleteHotel error:", err);
          throw err;
        }
      }
    }

    const current = getStoredLocalHotels();
    const filtered = current.filter((h) => h.id !== id);
    saveStoredLocalHotels(filtered);
    this.memoryCache = filtered;
    notifyHotelsUpdated(filtered, this.settingsCache || getStoredLocalSettings());

    return true;
  }

  async uploadHotelPhoto(file: File): Promise<string> {
    const res = await storageService.uploadFile(file, "hotels", {
      maxSizeMb: 5,
      allowedTypes: ["image/jpeg", "image/png", "image/webp", "image/jpg"],
    });
    return res.fileUrl;
  }

  subscribe(
    callback: (hotels: PartnerHotel[], settings: HotelSectionSettings) => void
  ): () => void {
    let firestoreHotelsUnsub: (() => void) | null = null;
    let firestoreSettingsUnsub: (() => void) | null = null;

    if (isFirebaseConfigured()) {
      try {
        const db = getFirebaseFirestore();
        if (db) {
          firestoreHotelsUnsub = onSnapshot(collection(db, "partner_hotels"), (snap) => {
            if (!snap.empty) {
              const map = new Map<string, PartnerHotel>();
              for (const d of snap.docs) {
                map.set(d.id, {
                  id: d.id,
                  ...(d.data() as Omit<PartnerHotel, "id">),
                });
              }
              const list = Array.from(map.values());
              list.sort((a, b) => (a.order || 999) - (b.order || 999));
              this.memoryCache = list;
              saveStoredLocalHotels(list);
              callback(list, this.settingsCache || getStoredLocalSettings());
            }
          });

          firestoreSettingsUnsub = onSnapshot(doc(db, "configs", "hotel_section"), (docSnap) => {
            if (docSnap.exists()) {
              const data = docSnap.data() as HotelSectionSettings;
              const merged = { ...DEFAULT_HOTEL_SETTINGS, ...data };
              this.settingsCache = merged;
              saveStoredLocalSettings(merged);
              callback(this.memoryCache || getStoredLocalHotels(), merged);
            }
          });
        }
      } catch (err) {
        console.warn("Firestore hotels subscription failed, using local fallback:", err);
      }
    }

    const handleUpdate = (e: any) => {
      const detail = e?.detail;
      if (detail?.hotels && detail?.settings) {
        callback(detail.hotels, detail.settings);
      } else {
        Promise.all([this.getHotels(), this.getSectionSettings()]).then(([htls, sets]) => {
          callback(htls, sets);
        });
      }
    };

    if (typeof window !== "undefined") {
      window.addEventListener("e4s_hotels_updated", handleUpdate);
      window.addEventListener("storage", (e) => {
        if (e.key === STORAGE_KEY_HOTELS || e.key === STORAGE_KEY_HOTEL_SETTINGS) {
          Promise.all([this.getHotels(), this.getSectionSettings()]).then(([htls, sets]) => {
            callback(htls, sets);
          });
        }
      });
    }

    // Initial broadcast
    Promise.all([this.getHotels(), this.getSectionSettings()]).then(([htls, sets]) => {
      callback(htls, sets);
    });

    return () => {
      if (firestoreHotelsUnsub) firestoreHotelsUnsub();
      if (firestoreSettingsUnsub) firestoreSettingsUnsub();
      if (typeof window !== "undefined") {
        window.removeEventListener("e4s_hotels_updated", handleUpdate);
      }
    };
  }
}

export const hotelService = new HotelService();
