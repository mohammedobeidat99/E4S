import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import {
  InvoiceContract,
  InvoiceLineItem,
  calculateInvoiceTotals,
  PaymentMethod,
} from "@/contracts/sponsors";
import { auditService } from "@/services/auditService";
import { getFirebaseFirestore, isFirebaseConfigured } from "./app";

const INVOICES_COLLECTION = "invoices";

export class FirebaseInvoiceService {
  private seeded = false;

  private async ensureSeeded(initialInvoices: InvoiceContract[]): Promise<void> {
    if (this.seeded) return;
    const db = getFirebaseFirestore();
    if (!db) return;

    try {
      const snap = await getDocs(collection(db, INVOICES_COLLECTION));
      if (snap.empty) {
        for (const inv of initialInvoices) {
          await setDoc(doc(db, INVOICES_COLLECTION, inv.id), inv);
        }
      }
      this.seeded = true;
    } catch (err) {
      console.warn("ensureSeeded invoices error:", err);
    }
  }

  async getInvoices(initialInvoices: InvoiceContract[]): Promise<InvoiceContract[]> {
    const db = getFirebaseFirestore();
    if (!db || !isFirebaseConfigured()) return initialInvoices;

    await this.ensureSeeded(initialInvoices);

    try {
      const snap = await getDocs(collection(db, INVOICES_COLLECTION));
      if (snap.empty) return initialInvoices;
      return snap.docs.map((d) => d.data() as InvoiceContract);
    } catch (err) {
      console.error("FirebaseInvoiceService.getInvoices error:", err);
      return initialInvoices;
    }
  }

  async createInvoice(params: {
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
    const db = getFirebaseFirestore();
    const id = `inv-${Date.now()}`;
    const invoiceNumber = `INV-2027-E4S-${String(Date.now()).slice(-4)}`;
    const totals = calculateInvoiceTotals(params.items, params.taxRatePercent ?? 0);

    const issueDate = new Date();
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + (params.dueDateDays ?? 30));

    const newInvoice: InvoiceContract = {
      id,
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

    if (db) {
      await setDoc(doc(db, INVOICES_COLLECTION, id), newInvoice);
    }

    await auditService.logAction({
      action: "invoice_created",
      actorId: params.operatorUid || "usr-admin",
      actorName: "E4S Conference Directorate",
      actorRole: "admin",
      targetId: id,
      targetName: invoiceNumber,
      targetType: "setting",
      details: { totalUsd: newInvoice.totalUsd, recipientEmail: newInvoice.recipientEmail },
    });

    return newInvoice;
  }

  async markInvoicePaid(
    invoiceId: string,
    paymentMethod: PaymentMethod,
    paymentReference?: string,
    operatorUid = "admin"
  ): Promise<boolean> {
    const db = getFirebaseFirestore();
    if (!db) return false;

    await updateDoc(doc(db, INVOICES_COLLECTION, invoiceId), {
      status: "paid",
      paidAt: new Date().toISOString(),
      paymentMethod,
      paymentReference,
    });

    await auditService.logAction({
      action: "invoice_marked_paid",
      actorId: operatorUid,
      actorName: "E4S Conference Directorate",
      actorRole: "admin",
      targetId: invoiceId,
      targetName: `Invoice ${invoiceId}`,
      targetType: "setting",
      details: { paymentMethod, paymentReference },
    });

    return true;
  }
}

export const firebaseInvoiceService = new FirebaseInvoiceService();
