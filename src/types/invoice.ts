export type TemplateId =
  | 'classic-boxed'
  | 'modern-minimal'
  | 'retail-billbook'
  | 'compact-gst';

export type TaxMode = 'exclusive' | 'inclusive';

export interface BankDetails {
  bankName: string;
  accountNumber: string;
  ifsc: string;
  upiId: string;
}

export interface ShopProfile {
  id: string;
  shopName: string;
  ownerName: string;
  address: string;
  phone: string;
  email: string;
  gstin: string;
  stateCode: string;
  stateName: string;
  invoicePrefix: string;
  nextInvoiceNo: number;
  defaultTemplate: TemplateId;
  terms: string;
  signatoryLabel: string;
  bankDetails?: BankDetails;
}

export interface CustomerDetails {
  name: string;
  phone: string;
  address: string;
  gstin: string;
  stateCode: string;
  stateName: string;
}

export interface LineItem {
  id: string;
  name: string;
  hsn: string;
  quantity: number;
  unit: string;
  rate: number;
  discountPercent: number;
  gstRate: number;
}

export interface InvoiceData {
  invoiceNo: string;
  invoiceDate: string; // YYYY-MM-DD
  placeOfSupply: string;
  taxMode: TaxMode;
  enableGst: boolean;
  roundOffEnabled: boolean;
  items: LineItem[];
  receivedAmount: number;
  paymentMode: string;
  notes: string;
}

export interface CalculatedLineItem extends LineItem {
  taxableValue: number;
  cgstRate: number;
  cgstAmount: number;
  sgstRate: number;
  sgstAmount: number;
  igstRate: number;
  igstAmount: number;
  totalTax: number;
  lineTotal: number;
}

export interface HsnSummaryRow {
  hsn: string;
  taxableValue: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalTax: number;
}

export interface InvoiceTotals {
  items: CalculatedLineItem[];
  isInterState: boolean;
  totalQuantity: number;
  subTotalTaxable: number;
  totalCgst: number;
  totalSgst: number;
  totalIgst: number;
  totalTax: number;
  rawTotal: number;
  roundOff: number;
  grandTotal: number;
  receivedAmount: number;
  balance: number;
  amountInWords: string;
  hsnSummary: HsnSummaryRow[];
}
