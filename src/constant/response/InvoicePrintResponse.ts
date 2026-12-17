export interface InvoicePrint {
  hotel: { name: string; address: string; phone: string; email: string; taxCode: string | null; logoUrl?: string | null };
  invoice: { id: number; code: string; status: string; issuedAt: string; paidAt: string | null; printedAt: string };
  eInvoice: { number: string; series: string; buyerName: string; taxCode: string | null } | null;
  guest: { name: string; phone: string; email: string | null };
  booking: { id: number; code: string; room: string | null; roomType: string | null; checkIn: string; checkOut: string; nights: number };
  lines: { id: number; type: "ROOM" | "SERVICE" | "FEE" | "TAX"; label: string; quantity: number; unit: "NIGHT" | "ITEM"; unitPrice: number; total: number }[];
  money: { subtotal: number; discount: number; serviceCharge: number; serviceChargePercent: number; tax: number; vatPercent: number; total: number; deposit: number; paid: number; refunded: number; remaining: number };
  cashier: string | null;
}
