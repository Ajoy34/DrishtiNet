/**
 * Supply store (Phase 4): catalogue, shop orders, admin pipeline. Browser-only; import lazily.
 * No payments: orders are cash on delivery or bank transfer, confirmed by admin.
 */
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocsFromServer as getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { getClientDb } from "@/lib/firebase/client";
import { toMillis } from "./normalise";
import type { Bilingual } from "./types";

const db = () => getClientDb();
type Raw = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

export const productCategories = ["frame", "lens", "contact_lens", "equipment"] as const;
export type ProductCategory = (typeof productCategories)[number];

export type Product = {
  id: string;
  sku: string;
  name: Bilingual;
  category: ProductCategory;
  description: Bilingual;
  wholesalePrice: number;
  stock: number;
  images: string[];
  active: boolean;
};

function normaliseProduct(id: string, r: Raw): Product {
  const category = str(r.category) as ProductCategory;
  return {
    id,
    sku: str(r.sku),
    name: { bn: str(r.nameBn) || str(r.nameEn), en: str(r.nameEn) || str(r.nameBn) },
    category: productCategories.includes(category) ? category : "equipment",
    description: { bn: str(r.descriptionBn), en: str(r.descriptionEn) },
    wholesalePrice: num(r.wholesalePrice),
    stock: num(r.stock),
    images: Array.isArray(r.images) ? r.images.filter((x): x is string => typeof x === "string") : [],
    active: r.active !== false,
  };
}

export async function fetchProducts(includeInactive = false): Promise<Product[]> {
  const snap = await getDocs(query(collection(db(), "products"), limit(1000)));
  return snap.docs
    .map((d) => normaliseProduct(d.id, d.data()))
    .filter((p) => includeInactive || p.active)
    .sort((a, b) => a.category.localeCompare(b.category) || a.name.en.localeCompare(b.name.en));
}

export type ProductInput = {
  sku: string;
  nameBn: string;
  nameEn: string;
  category: ProductCategory;
  descriptionBn: string;
  descriptionEn: string;
  wholesalePrice: number;
  stock: number;
  images: string[];
  active: boolean;
};

export async function saveProduct(p: ProductInput, id?: string): Promise<void> {
  const data = { ...p, updatedAt: serverTimestamp() };
  if (id) await setDoc(doc(db(), "products", id), data, { merge: true });
  else await addDoc(collection(db(), "products"), { ...data, createdAt: serverTimestamp() });
}

export async function deleteProduct(id: string): Promise<void> {
  await deleteDoc(doc(db(), "products", id));
}

// ── Orders ─────────────────────────────────────────────────────────────────

export const orderStatuses = ["requested", "confirmed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof orderStatuses)[number];
export type PaymentMethod = "cod" | "bank_transfer";
export type OrderItem = { productId: string; sku: string; name: string; qty: number; unitPrice: number };

export type SupplyOrder = {
  id: string;
  shopId: string;
  ownerUid: string;
  items: OrderItem[];
  total: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  note: string;
  createdAt: number | null;
  updatedAt: number | null;
};

function normaliseOrder(id: string, r: Raw): SupplyOrder {
  const status = str(r.status) as OrderStatus;
  return {
    id,
    shopId: str(r.shopId),
    ownerUid: str(r.ownerUid),
    items: (Array.isArray(r.items) ? r.items : []).map((x) => {
      const i = (x ?? {}) as Raw;
      return { productId: str(i.productId), sku: str(i.sku), name: str(i.name), qty: num(i.qty), unitPrice: num(i.unitPrice) };
    }),
    total: num(r.total),
    paymentMethod: str(r.paymentMethod) === "bank_transfer" ? "bank_transfer" : "cod",
    status: orderStatuses.includes(status) ? status : "requested",
    note: str(r.note),
    createdAt: toMillis(r.createdAt),
    updatedAt: toMillis(r.updatedAt),
  };
}

export const orderTotal = (items: OrderItem[]) => items.reduce((sum, i) => sum + i.qty * i.unitPrice, 0);

/** Prices and names come from the catalogue at the moment of ordering, not from the cart. */
export async function placeOrder(input: {
  shopId: string;
  ownerUid: string;
  cart: Record<string, number>;
  paymentMethod: PaymentMethod;
  note: string;
}): Promise<string> {
  const products = await fetchProducts();
  const items: OrderItem[] = Object.entries(input.cart).flatMap(([productId, qty]) => {
    const p = products.find((x) => x.id === productId);
    return p && qty > 0 ? [{ productId, sku: p.sku, name: p.name.en, qty: Math.floor(qty), unitPrice: p.wholesalePrice }] : [];
  });
  if (!items.length) throw new Error("empty-cart");
  const ref = await addDoc(collection(db(), "supplyOrders"), {
    shopId: input.shopId,
    ownerUid: input.ownerUid,
    items,
    total: orderTotal(items),
    paymentMethod: input.paymentMethod,
    status: "requested",
    ...(input.note.trim() ? { note: input.note.trim().slice(0, 500) } : {}),
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

const byNewest = (a: SupplyOrder, b: SupplyOrder) => (b.createdAt ?? 0) - (a.createdAt ?? 0);

export async function fetchMyOrders(uid: string): Promise<SupplyOrder[]> {
  const snap = await getDocs(query(collection(db(), "supplyOrders"), where("ownerUid", "==", uid), limit(500)));
  return snap.docs.map((d) => normaliseOrder(d.id, d.data())).sort(byNewest);
}

export async function cancelMyOrder(orderId: string): Promise<void> {
  await updateDoc(doc(db(), "supplyOrders", orderId), { status: "cancelled", updatedAt: serverTimestamp() });
}

export async function fetchAllOrders(): Promise<SupplyOrder[]> {
  const snap = await getDocs(query(collection(db(), "supplyOrders"), limit(2000)));
  return snap.docs.map((d) => normaliseOrder(d.id, d.data())).sort(byNewest);
}

/**
 * Admin moves an order along. Stock goes down when an order is confirmed and comes back
 * if a confirmed or shipped order is cancelled. One atomic batch.
 */
export async function setOrderStatus(order: SupplyOrder, next: OrderStatus, adminUid: string): Promise<void> {
  const batch = writeBatch(db());
  batch.update(doc(db(), "supplyOrders", order.id), { status: next, updatedAt: serverTimestamp(), updatedBy: adminUid });
  const reserve = order.status === "requested" && next === "confirmed";
  const release = (order.status === "confirmed" || order.status === "shipped") && next === "cancelled";
  if (reserve || release) {
    for (const item of order.items) {
      if (item.productId) batch.update(doc(db(), "products", item.productId), { stock: increment(reserve ? -item.qty : item.qty) });
    }
  }
  await batch.commit();
}
