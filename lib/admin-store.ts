import { db, products, workshops, orders, workshopBookings } from "@/db";
import { eq } from "drizzle-orm";
import { ARTWORKS_DATA, type ArtworkDetail } from "./artworks-data";
import { WORKSHOPS_DATA, type WorkshopItem } from "./workshops-data";

export interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  items: {
    title: string;
    quantity: number;
    price: number;
    imageUrl?: string;
  }[];
  totalAmount: number;
  currency: string;
  status: "pending" | "paid" | "shipped" | "completed" | "cancelled";
  paymentProvider: string;
  shippingAddress: string;
  createdAt: string;
}

export interface AdminBooking {
  id: string;
  ticketCode: string;
  workshopId: string;
  workshopTitle: string;
  workshopDate: string;
  attendeeName: string;
  attendeeEmail: string;
  seatCount: number;
  totalPrice: number;
  status: "confirmed" | "attended" | "cancelled";
  createdAt: string;
}

export interface AdminDataStore {
  artworks: ArtworkDetail[];
  workshops: WorkshopItem[];
  orders: AdminOrder[];
  bookings: AdminBooking[];
}

declare global {
  var _adminStore: AdminDataStore | undefined;
}

function isDbConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim() !== "");
}

export function getMemoryStore(): AdminDataStore {
  if (!globalThis._adminStore) {
    globalThis._adminStore = {
      artworks: [...ARTWORKS_DATA],
      workshops: [...WORKSHOPS_DATA],
      orders: [],
      bookings: [],
    };
  }
  return globalThis._adminStore;
}

// ==========================================
// MAPPERS (Database <-> Application Models)
// ==========================================

function mapProductToArtwork(row: typeof products.$inferSelect): ArtworkDetail {
  const meta = (row.metadata as Record<string, any>) || {};
  const rawDimensions = meta.dimensions
    ? meta.dimensions
    : typeof row.dimensions === "string"
      ? row.dimensions
      : (row.dimensions as any)?.value || "";
  const dimensionsStr = typeof rawDimensions === "string" ? rawDimensions : String(rawDimensions || "");

  return {
    id: String(row.id),
    slug: row.slug,
    title: row.title,
    collectionName: meta.collectionName || "nonvalue — object",
    category: meta.category || "Takı & Obje",
    categoryEn: meta.categoryEn,
    price: row.price || `₺${Number(row.rawPrice || 0).toLocaleString("tr-TR")}`,
    rawPrice: Number(row.rawPrice || 0),
    stock: row.stock,
    isUniquePiece: meta.isUniquePiece ?? true,
    year: meta.year || "2025",
    material: meta.material || "",
    materialEn: meta.materialEn,
    dimensions: dimensionsStr,
    dimensionsEn: meta.dimensionsEn,
    weight: meta.weight || "",
    technique: meta.technique || "",
    techniqueEn: meta.techniqueEn,
    finish: meta.finish || "",
    finishEn: meta.finishEn,
    description: row.description || "",
    descriptionEn: row.descriptionEn || undefined,
    editorialNote: meta.editorialNote || "",
    editorialNoteEn: meta.editorialNoteEn,
    images: (row.images as string[]) || [],
    specs: meta.specs || [],
    specsEn: meta.specsEn,
    isFeatured: row.isFeatured,
    archiveCoords: (row.archiveCoords as { x: number; y: number }) || meta.archiveCoords || { x: 50, y: 50 },
    purchaseUrl: meta.purchaseUrl,
  };
}

function mapArtworkToProductValues(artwork: ArtworkDetail) {
  const {
    id,
    slug,
    title,
    description,
    descriptionEn,
    price,
    rawPrice,
    stock,
    isFeatured,
    archiveCoords,
    images,
    dimensions,
    ...rest
  } = artwork;

  const rawPriceVal = String(
    rawPrice || (typeof price === "string" ? price.replace(/[^0-9.]/g, "") : 0) || 0
  );

  return {
    id: String(id),
    slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    title,
    description: description || "",
    descriptionEn: descriptionEn || null,
    price: price || `₺${Number(rawPriceVal).toLocaleString("tr-TR")}`,
    rawPrice: rawPriceVal,
    stock: Number(stock ?? 1),
    isFeatured: Boolean(isFeatured),
    archiveCoords: archiveCoords || { x: 50, y: 50 },
    images: Array.isArray(images) ? images : [],
    dimensions: dimensions ? { value: dimensions } : null,
    metadata: {
      ...rest,
      dimensions,
    },
    updatedAt: new Date(),
  };
}

function mapWorkshopToItem(row: typeof workshops.$inferSelect): WorkshopItem {
  const meta = (row.metadata as Record<string, any>) || {};
  return {
    id: String(row.id),
    slug: row.slug,
    title: row.title,
    titleEn: row.titleEn || row.title,
    description: row.description || "",
    descriptionEn: row.descriptionEn || "",
    category: (row.category as any) || "casting",
    categoryTitle: row.categoryTitle || meta.categoryTitle || "Atölye",
    categoryTitleEn: row.categoryTitleEn || meta.categoryTitleEn || "Workshop",
    instructor: row.instructor || "Derin Buse Demirkaya",
    location: row.location || "",
    locationEn: row.locationEn || "",
    durationMinutes: row.durationMinutes || 180,
    price: row.price || `₺${Number(row.rawPrice || 0).toLocaleString("tr-TR")}`,
    rawPrice: Number(row.rawPrice || 0),
    capacity: row.capacity || 8,
    enrolledCount: row.enrolledCount || 0,
    dateOffsetDays: row.dateOffsetDays ?? meta.dateOffsetDays ?? 7,
    hour: row.hour ?? meta.hour ?? 13,
    imageUrl: row.imageUrl || "",
    materialsIncluded: row.materialsIncluded || "",
    materialsIncludedEn: row.materialsIncludedEn || "",
  };
}

function mapItemToWorkshopValues(item: WorkshopItem) {
  return {
    id: String(item.id),
    slug: item.slug || item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    title: item.title,
    titleEn: item.titleEn || item.title,
    description: item.description || "",
    descriptionEn: item.descriptionEn || "",
    category: item.category || "casting",
    categoryTitle: item.categoryTitle || "Atölye",
    categoryTitleEn: item.categoryTitleEn || "Workshop",
    instructor: item.instructor || "Derin Buse Demirkaya",
    location: item.location || "",
    locationEn: item.locationEn || "",
    durationMinutes: Number(item.durationMinutes || 180),
    price: item.price || `₺${item.rawPrice.toLocaleString("tr-TR")}`,
    rawPrice: String(item.rawPrice || 0),
    capacity: Number(item.capacity || 8),
    enrolledCount: Number(item.enrolledCount || 0),
    dateOffsetDays: Number(item.dateOffsetDays ?? 7),
    hour: Number(item.hour ?? 13),
    imageUrl: item.imageUrl || "",
    materialsIncluded: item.materialsIncluded || "",
    materialsIncludedEn: item.materialsIncludedEn || "",
    date: new Date(Date.now() + (item.dateOffsetDays ?? 7) * 86400000),
    metadata: {},
    updatedAt: new Date(),
  };
}

function mapOrderToAdminOrder(row: typeof orders.$inferSelect): AdminOrder {
  return {
    id: String(row.id),
    orderNumber: row.orderNumber,
    customerName: row.customerName || "Misafir Müşteri",
    customerEmail: row.customerEmail || "noreply@nonvalue.studio",
    items: (row.items as AdminOrder["items"]) || [],
    totalAmount: Number(row.totalAmount || 0),
    currency: row.currency || "TRY",
    status: row.status as AdminOrder["status"],
    paymentProvider: row.paymentProvider || "stripe",
    shippingAddress: row.shippingAddress || "",
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : new Date().toISOString(),
  };
}

function mapBookingToAdminBooking(row: typeof workshopBookings.$inferSelect): AdminBooking {
  return {
    id: String(row.id),
    ticketCode: row.ticketCode,
    workshopId: String(row.workshopId || ""),
    workshopTitle: row.workshopTitle || "",
    workshopDate: row.workshopDate || "",
    attendeeName: row.attendeeName,
    attendeeEmail: row.attendeeEmail,
    seatCount: row.seatCount || 1,
    totalPrice: Number(row.totalPrice || 0),
    status: row.status as AdminBooking["status"],
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : new Date().toISOString(),
  };
}

// ==========================================
// ARTWORK CRUD OPERATIONS
// ==========================================

export async function getStoredArtworks(): Promise<ArtworkDetail[]> {
  if (isDbConfigured()) {
    try {
      const rows = await db.select().from(products);
      if (rows && rows.length > 0) {
        return rows.map(mapProductToArtwork);
      }
      // PostgreSQL tablosu boşsa ilk okumada otomatik seed yap
      console.log("PostgreSQL products tablosu boş. ARTWORKS_DATA veritabanına otomatik seed ediliyor...");
      for (const art of ARTWORKS_DATA) {
        try {
          await db.insert(products).values(mapArtworkToProductValues(art)).onConflictDoNothing();
        } catch (seedErr) {
          console.warn("Art seed item error:", seedErr);
        }
      }
      const seededRows = await db.select().from(products);
      if (seededRows && seededRows.length > 0) {
        return seededRows.map(mapProductToArtwork);
      }
      return [...ARTWORKS_DATA];
    } catch (err) {
      console.warn("PostgreSQL okuma hatası, bellekteki store kullanılıyor:", err);
    }
  } else {
    console.warn("DATABASE_URL tanımlı değil. Bellekteki (in-memory) fallback store kullanılıyor.");
  }
  return getMemoryStore().artworks;
}

export async function saveArtworkToStore(artwork: ArtworkDetail): Promise<ArtworkDetail> {
  const store = getMemoryStore();
  const index = store.artworks.findIndex((a) => a.id === artwork.id);
  if (index >= 0) {
    store.artworks[index] = { ...artwork };
  } else {
    store.artworks.unshift({ ...artwork });
  }

  if (isDbConfigured()) {
    try {
      const values = mapArtworkToProductValues(artwork);
      await db.insert(products).values(values).onConflictDoUpdate({
        target: products.id,
        set: values,
      });
    } catch (err) {
      console.warn("PostgreSQL saveArtwork error:", err);
    }
  }
  return artwork;
}

export async function deleteArtworkFromStore(id: string): Promise<boolean> {
  const store = getMemoryStore();
  const initialLength = store.artworks.length;
  store.artworks = store.artworks.filter((a) => a.id !== id);
  const wasDeleted = store.artworks.length < initialLength;

  if (isDbConfigured()) {
    try {
      await db.delete(products).where(eq(products.id, id));
      return true;
    } catch (err) {
      console.warn("PostgreSQL deleteArtwork error:", err);
    }
  }
  return wasDeleted;
}

export async function updateArtworkStockInStore(id: string, newStock: number): Promise<ArtworkDetail | null> {
  const store = getMemoryStore();
  const item = store.artworks.find((a) => a.id === id);
  if (item) {
    item.stock = Math.max(0, newStock);
  }

  if (isDbConfigured()) {
    try {
      await db.update(products).set({ stock: Math.max(0, newStock), updatedAt: new Date() }).where(eq(products.id, id));
      const updatedRow = await db.select().from(products).where(eq(products.id, id)).limit(1);
      if (updatedRow && updatedRow.length > 0) {
        return mapProductToArtwork(updatedRow[0]);
      }
    } catch (err) {
      console.warn("PostgreSQL updateStock error:", err);
    }
  }
  return item || null;
}

export async function toggleArtworkFeaturedInStore(id: string): Promise<boolean> {
  const store = getMemoryStore();
  const item = store.artworks.find((a) => a.id === id);
  let newFeatured = false;
  if (item) {
    item.isFeatured = !item.isFeatured;
    newFeatured = item.isFeatured;
  }

  if (isDbConfigured()) {
    try {
      const current = await db.select().from(products).where(eq(products.id, id)).limit(1);
      if (current && current.length > 0) {
        newFeatured = !current[0].isFeatured;
        await db.update(products).set({ isFeatured: newFeatured, updatedAt: new Date() }).where(eq(products.id, id));
      }
    } catch (err) {
      console.warn("PostgreSQL toggleFeatured error:", err);
    }
  }
  return newFeatured;
}

export async function updateArtworkCoordsInStore(id: string, coords: { x: number; y: number }): Promise<boolean> {
  const store = getMemoryStore();
  const item = store.artworks.find((a) => a.id === id);
  if (item) {
    item.archiveCoords = coords;
  }

  if (isDbConfigured()) {
    try {
      await db.update(products).set({ archiveCoords: coords, updatedAt: new Date() }).where(eq(products.id, id));
      return true;
    } catch (err) {
      console.warn("PostgreSQL updateCoords error:", err);
    }
  }
  return Boolean(item);
}

export async function batchUpdateArtworkCoordsInStore(items: { id: string; coords: { x: number; y: number } }[]): Promise<boolean> {
  const store = getMemoryStore();
  items.forEach(({ id, coords }) => {
    const item = store.artworks.find((a) => a.id === id);
    if (item) {
      item.archiveCoords = coords;
    }
  });

  if (isDbConfigured()) {
    try {
      for (const { id, coords } of items) {
        await db.update(products).set({ archiveCoords: coords, updatedAt: new Date() }).where(eq(products.id, id));
      }
      return true;
    } catch (err) {
      console.warn("PostgreSQL batchUpdateCoords error:", err);
    }
  }
  return true;
}

// ==========================================
// WORKSHOP CRUD OPERATIONS
// ==========================================

export async function getStoredWorkshops(): Promise<WorkshopItem[]> {
  if (isDbConfigured()) {
    try {
      const rows = await db.select().from(workshops);
      if (rows && rows.length > 0) {
        return rows.map(mapWorkshopToItem);
      }
      if (WORKSHOPS_DATA.length > 0) {
        for (const ws of WORKSHOPS_DATA) {
          await db.insert(workshops).values(mapItemToWorkshopValues(ws)).onConflictDoNothing();
        }
        const seeded = await db.select().from(workshops);
        if (seeded && seeded.length > 0) return seeded.map(mapWorkshopToItem);
      }
      return [];
    } catch (err) {
      console.warn("PostgreSQL getWorkshops error:", err);
    }
  }
  return getMemoryStore().workshops;
}

export async function saveWorkshopToStore(workshop: WorkshopItem): Promise<WorkshopItem> {
  const store = getMemoryStore();
  const index = store.workshops.findIndex((w) => w.id === workshop.id);
  if (index >= 0) {
    store.workshops[index] = { ...workshop };
  } else {
    store.workshops.unshift({ ...workshop });
  }

  if (isDbConfigured()) {
    try {
      const values = mapItemToWorkshopValues(workshop);
      await db.insert(workshops).values(values).onConflictDoUpdate({
        target: workshops.id,
        set: values,
      });
    } catch (err) {
      console.warn("PostgreSQL saveWorkshop error:", err);
    }
  }
  return workshop;
}

export async function updateWorkshopEnrollmentInStore(id: string, delta: number): Promise<WorkshopItem | null> {
  const store = getMemoryStore();
  const item = store.workshops.find((w) => w.id === id);
  if (item) {
    item.enrolledCount = Math.max(0, Math.min(item.capacity, item.enrolledCount + delta));
  }

  if (isDbConfigured()) {
    try {
      const current = await db.select().from(workshops).where(eq(workshops.id, id)).limit(1);
      if (current && current.length > 0) {
        const capacity = current[0].capacity || 8;
        const newEnrolled = Math.max(0, Math.min(capacity, (current[0].enrolledCount || 0) + delta));
        await db.update(workshops).set({ enrolledCount: newEnrolled, updatedAt: new Date() }).where(eq(workshops.id, id));
        const updated = await db.select().from(workshops).where(eq(workshops.id, id)).limit(1);
        if (updated && updated.length > 0) {
          return mapWorkshopToItem(updated[0]);
        }
      }
    } catch (err) {
      console.warn("PostgreSQL updateWorkshopEnrollment error:", err);
    }
  }
  return item || null;
}

export async function deleteWorkshopFromStore(id: string): Promise<boolean> {
  const store = getMemoryStore();
  const initialLength = store.workshops.length;
  store.workshops = store.workshops.filter((w) => w.id !== id);
  const wasDeleted = store.workshops.length < initialLength;

  if (isDbConfigured()) {
    try {
      await db.delete(workshops).where(eq(workshops.id, id));
      return true;
    } catch (err) {
      console.warn("PostgreSQL deleteWorkshop error:", err);
    }
  }
  return wasDeleted;
}

// ==========================================
// ORDERS & BOOKINGS CRUD OPERATIONS
// ==========================================

export async function getStoredOrders(): Promise<AdminOrder[]> {
  if (isDbConfigured()) {
    try {
      const rows = await db.select().from(orders);
      if (rows) {
        return rows.map(mapOrderToAdminOrder);
      }
    } catch (err) {
      console.warn("PostgreSQL getOrders error:", err);
    }
  }
  return getMemoryStore().orders;
}

export async function updateOrderStatusInStore(orderId: string, status: AdminOrder["status"]): Promise<boolean> {
  const store = getMemoryStore();
  const order = store.orders.find((o) => o.id === orderId);
  if (order) {
    order.status = status;
  }

  if (isDbConfigured()) {
    try {
      await db.update(orders).set({ status: status as any, updatedAt: new Date() }).where(eq(orders.id, orderId));
      return true;
    } catch (err) {
      console.warn("PostgreSQL updateOrderStatus error:", err);
    }
  }
  return Boolean(order);
}

export async function getStoredBookings(): Promise<AdminBooking[]> {
  if (isDbConfigured()) {
    try {
      const rows = await db.select().from(workshopBookings);
      if (rows) {
        return rows.map(mapBookingToAdminBooking);
      }
    } catch (err) {
      console.warn("PostgreSQL getBookings error:", err);
    }
  }
  return getMemoryStore().bookings;
}

export async function updateBookingStatusInStore(bookingId: string, status: AdminBooking["status"]): Promise<boolean> {
  const store = getMemoryStore();
  const booking = store.bookings.find((b) => b.id === bookingId);
  if (booking) {
    booking.status = status;
  }

  if (isDbConfigured()) {
    try {
      await db.update(workshopBookings).set({ status: status as any, updatedAt: new Date() }).where(eq(workshopBookings.id, bookingId));
      return true;
    } catch (err) {
      console.warn("PostgreSQL updateBookingStatus error:", err);
    }
  }
  return Boolean(booking);
}
