/**
 * E4S International Conference 2027 — Invoicing & Billing Service
 * Host: North Carolina A&T State University | June 15-16, 2027
 */

import { InvoiceContract, InvoiceLineItem, calculateInvoiceTotals, PaymentMethod } from "@/contracts/sponsors";
import { recordAuditLog } from "./auditService";
import { firebaseInvoiceService } from "./firebase/invoiceService";
import { isFirebaseConfigured } from "./firebase/app";

const STORAGE_KEY_INVOICES = "e4s_invoices_v1";

const INITIAL_INVOICES: InvoiceContract[] = [
  {
    id: "inv-01",
    invoiceNumber: "INV-2027-E4S-001",
    recipientName: "Dr. Marcus Vance",
    recipientEmail: "alliances@siemens-energy.com",
    organization: "Siemens Energy Global",
    taxOrVatId: "US-DE-9428511",
    billingAddress: "Otto-Hahn-Ring 6, 81739 Munich, Germany",
    items: [
      {
        description: "E4S 2027 Diamond Strategic Partnership Package (June 15-16, 2027)",
        quantity: 1,
        unitPriceUsd: 25000,
        totalUsd: 25000,
      },
    ],
    subtotalUsd: 25000,
    taxUsd: 0,
    totalUsd: 25000,
    currency: "USD",
    status: "paid",
    issueDate: "2026-11-01T10:00:00Z",
    dueDate: "2026-11-15T23:59:59Z",
    paidAt: "2026-11-05T14:22:00Z",
    paymentMethod: "bank_wire",
    paymentReference: "WIRE-REF-9923841",
    notes: "Wire transfer received via NC A&T Foundation Conference Account.",
  },
  {
    id: "inv-02",
    invoiceNumber: "INV-2027-E4S-002",
    recipientName: "Sarah Jenkins, PE",
    recipientEmail: "partnerships@duke-energy.com",
    organization: "Duke Energy Clean Transition",
    billingAddress: "526 S Church St, Charlotte, NC 28202, USA",
    items: [
      {
        description: "E4S 2027 Platinum Sponsorship Package (June 15-16, 2027)",
        quantity: 1,
        unitPriceUsd: 15000,
        totalUsd: 15000,
      },
    ],
    subtotalUsd: 15000,
    taxUsd: 0,
    totalUsd: 15000,
    currency: "USD",
    status: "paid",
    issueDate: "2026-11-04T12:00:00Z",
    dueDate: "2026-11-20T23:59:59Z",
    paidAt: "2026-11-10T09:12:00Z",
    paymentMethod: "bank_wire",
    paymentReference: "WIRE-DUKE-77291",
  },
  {
    id: "inv-03",
    invoiceNumber: "INV-2027-E4S-003",
    recipientName: "Dr. Laila Al-Mansoor",
    recipientEmail: "l.almansoor@uqu.edu.sa",
    organization: "Umm Al-Qura University",
    billingAddress: "Faculty of Engineering, Makkah, Saudi Arabia",
    items: [
      {
        description: "Author Full Registration & Presentation Pass (Track: Energy)",
        quantity: 1,
        unitPriceUsd: 550,
        totalUsd: 550,
      },
    ],
    subtotalUsd: 550,
    taxUsd: 0,
    totalUsd: 550,
    currency: "USD",
    status: "issued",
    issueDate: "2026-11-15T08:00:00Z",
    dueDate: "2026-12-15T23:59:59Z",
    paymentMethod: "stripe_card",
  },
];

let inMemoryInvoices: InvoiceContract[] = [...INITIAL_INVOICES];

export async function getInvoices(): Promise<InvoiceContract[]> {
  if (isFirebaseConfigured()) {
    return firebaseInvoiceService.getInvoices(INITIAL_INVOICES);
  }
  if (typeof window === "undefined") return inMemoryInvoices;
  const raw = localStorage.getItem(STORAGE_KEY_INVOICES);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY_INVOICES, JSON.stringify(INITIAL_INVOICES));
    return inMemoryInvoices;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return inMemoryInvoices;
  }
}

export async function createInvoice(params: {
  recipientName: string;
  recipientEmail: string;
  organization: string;
  billingAddress: string;
  items: InvoiceLineItem[];
  dueDateDays?: number;
  taxRatePercent?: number;
  notes?: string;
  operatorUid?: string;
}): Promise<InvoiceContract> {
  if (isFirebaseConfigured()) {
    return firebaseInvoiceService.createInvoice(params);
  }
  const invoices = await getInvoices();
  const nextNum = invoices.length + 1;
  const invoiceNumber = `INV-2027-E4S-${String(nextNum).padStart(3, "0")}`;
  const totals = calculateInvoiceTotals(params.items, params.taxRatePercent ?? 0);

  const issueDate = new Date();
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + (params.dueDateDays ?? 30));

  const newInvoice: InvoiceContract = {
    id: `inv-${Date.now()}`,
    invoiceNumber,
    recipientName: params.recipientName,
    recipientEmail: params.recipientEmail,
    organization: params.organization,
    billingAddress: params.billingAddress,
    items: params.items,
    subtotalUsd: totals.subtotal,
    taxUsd: totals.tax,
    totalUsd: totals.total,
    currency: "USD",
    status: "issued",
    issueDate: issueDate.toISOString(),
    dueDate: dueDate.toISOString(),
    notes: params.notes,
  };

  const updated = [newInvoice, ...invoices];
  inMemoryInvoices = updated;
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY_INVOICES, JSON.stringify(updated));
  }

  recordAuditLog({
    action: "create",
    actorId: params.operatorUid || "system",
    actorName: "Billing System",
    actorRole: "admin",
    targetType: "setting",
    targetId: newInvoice.id,
    details: { invoiceNumber, totalUsd: newInvoice.totalUsd, recipientEmail: newInvoice.recipientEmail },
  });

  return newInvoice;
}

export async function markInvoicePaid(
  invoiceId: string,
  paymentMethod: PaymentMethod,
  paymentReference?: string,
  operatorUid = "admin"
): Promise<boolean> {
  if (isFirebaseConfigured()) {
    return firebaseInvoiceService.markInvoicePaid(invoiceId, paymentMethod, paymentReference, operatorUid);
  }
  const invoices = await getInvoices();
  const target = invoices.find((inv) => inv.id === invoiceId);
  if (!target) return false;

  target.status = "paid";
  target.paidAt = new Date().toISOString();
  target.paymentMethod = paymentMethod;
  target.paymentReference = paymentReference;

  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY_INVOICES, JSON.stringify(invoices));
  }

  recordAuditLog({
    action: "update",
    actorId: operatorUid,
    actorName: "Finance Desk",
    actorRole: "admin",
    targetType: "setting",
    targetId: invoiceId,
    details: { status: "paid", paymentMethod, paymentReference },
  });

  return true;
}
