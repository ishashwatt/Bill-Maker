import type {
  CalculatedLineItem,
  CustomerDetails,
  HsnSummaryRow,
  InvoiceData,
  InvoiceTotals,
  LineItem,
  ShopProfile,
} from '../types/invoice';

export const INDIAN_STATES: Record<string, string> = {
  '01': 'Jammu & Kashmir',
  '02': 'Himachal Pradesh',
  '03': 'Punjab',
  '04': 'Chandigarh',
  '05': 'Uttarakhand',
  '06': 'Haryana',
  '07': 'Delhi',
  '08': 'Rajasthan',
  '09': 'Uttar Pradesh',
  '10': 'Bihar',
  '11': 'Sikkim',
  '12': 'Arunachal Pradesh',
  '13': 'Nagaland',
  '14': 'Manipur',
  '15': 'Mizoram',
  '16': 'Tripura',
  '17': 'Meghalaya',
  '18': 'Assam',
  '19': 'West Bengal',
  '20': 'Jharkhand',
  '21': 'Odisha',
  '22': 'Chhattisgarh',
  '23': 'Madhya Pradesh',
  '24': 'Gujarat',
  '25': 'Daman & Diu',
  '26': 'Dadra & Nagar Haveli',
  '27': 'Maharashtra',
  '28': 'Andhra Pradesh (Old)',
  '29': 'Karnataka',
  '30': 'Goa',
  '31': 'Lakshadweep',
  '32': 'Kerala',
  '33': 'Tamil Nadu',
  '34': 'Puducherry',
  '35': 'Andaman & Nicobar Islands',
  '36': 'Telangana',
  '37': 'Andhra Pradesh',
  '38': 'Ladakh',
  '97': 'Other Territory',
};

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const GSTIN_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export interface GstinValidationResult {
  valid: boolean;
  stateCode: string;
  stateName: string;
  error?: string;
}

function computeGstinChecksum(first14: string): string {
  let factor = 2;
  let sum = 0;
  const mod = GSTIN_CHARS.length;

  for (let i = first14.length - 1; i >= 0; i--) {
    const codePoint = GSTIN_CHARS.indexOf(first14[i]);
    if (codePoint === -1) return '';
    let addend = factor * codePoint;
    factor = factor === 2 ? 1 : 2;
    addend = Math.floor(addend / mod) + (addend % mod);
    sum += addend;
  }

  const remainder = sum % mod;
  const checkCodePoint = (mod - remainder) % mod;
  return GSTIN_CHARS[checkCodePoint];
}

export function validateGstin(raw: string): GstinValidationResult {
  const gstin = raw.trim().toUpperCase();
  if (!gstin) {
    return { valid: true, stateCode: '', stateName: '' };
  }

  if (gstin.length !== 15) {
    return {
      valid: false,
      stateCode: '',
      stateName: '',
      error: 'GSTIN must be 15 characters',
    };
  }

  if (!GSTIN_REGEX.test(gstin)) {
    return {
      valid: false,
      stateCode: '',
      stateName: '',
      error: 'Invalid GSTIN format (e.g. 23ABCDE1234F1Z5)',
    };
  }

  const stateCode = gstin.slice(0, 2);
  const stateName = INDIAN_STATES[stateCode] ?? '';
  if (!stateName) {
    return {
      valid: false,
      stateCode,
      stateName: '',
      error: `Unknown state code "${stateCode}"`,
    };
  }

  const expectedCheck = computeGstinChecksum(gstin.slice(0, 14));
  if (expectedCheck !== gstin[14]) {
    return {
      valid: false,
      stateCode,
      stateName,
      error: 'GSTIN checksum digit mismatch',
    };
  }

  return { valid: true, stateCode, stateName };
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDateDDMMYYYY(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const TENS = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'SevenTy'.replace('T', 't'),
  'Eighty',
  'Ninety',
];

function twoDigitsToWords(n: number): string {
  if (n === 0) return '';
  if (n < 20) return ONES[n];
  const ten = Math.floor(n / 10);
  const one = n % 10;
  return one ? `${TENS[ten]} ${ONES[one]}` : TENS[ten];
}

function integerToIndianWords(num: number): string {
  if (num === 0) return 'Zero';

  const parts: string[] = [];
  const crore = Math.floor(num / 10000000);
  num %= 10000000;
  const lakh = Math.floor(num / 100000);
  num %= 100000;
  const thousand = Math.floor(num / 1000);
  num %= 1000;
  const hundred = Math.floor(num / 100);
  const rest = num % 100;

  if (crore > 0) parts.push(`${integerToIndianWords(crore)} Crore`);
  if (lakh > 0) parts.push(`${twoDigitsToWords(lakh)} Lakh`);
  if (thousand > 0) parts.push(`${twoDigitsToWords(thousand)} Thousand`);
  if (hundred > 0) parts.push(`${ONES[hundred]} Hundred`);
  if (rest > 0) parts.push(twoDigitsToWords(rest));

  return parts.join(' ').trim();
}

export function numberToIndianWords(amount: number): string {
  const safe = Math.max(0, round2(amount));
  const rupees = Math.floor(safe);
  const paise = Math.round((safe - rupees) * 100);

  const rupeeWords = `${integerToIndianWords(rupees)} Rupees`;
  if (paise > 0) {
    return `${rupeeWords} and ${twoDigitsToWords(paise)} Paise only`;
  }
  return `${rupeeWords} only`;
}

export function calculateInvoiceTotals(
  shop: ShopProfile,
  customer: CustomerDetails,
  invoice: InvoiceData
): InvoiceTotals {
  const shopState = shop.stateCode || (shop.gstin ? shop.gstin.slice(0, 2) : '');
  const custState =
    customer.stateCode || (customer.gstin ? customer.gstin.slice(0, 2) : '');

  const isInterState = Boolean(
    invoice.enableGst &&
      shopState &&
      ((custState && custState !== shopState) ||
        (invoice.placeOfSupply &&
          INDIAN_STATES[shopState] &&
          invoice.placeOfSupply.toLowerCase() !==
            INDIAN_STATES[shopState].toLowerCase()))
  );

  const hsnMap = new Map<string, HsnSummaryRow>();

  let totalQuantity = 0;
  let subTotalTaxable = 0;
  let totalCgst = 0;
  let totalSgst = 0;
  let totalIgst = 0;

  const calculatedItems: CalculatedLineItem[] = invoice.items.map((item) => {
    const qty = Math.max(0, Number(item.quantity) || 0);
    const rate = Math.max(0, Number(item.rate) || 0);
    const disc = Math.min(100, Math.max(0, Number(item.discountPercent) || 0));
    const gstRate = invoice.enableGst ? Math.max(0, Number(item.gstRate) || 0) : 0;

    const grossAfterDisc = qty * rate * (1 - disc / 100);

    let taxableValue = 0;
    let totalTax = 0;

    if (invoice.taxMode === 'inclusive' && gstRate > 0) {
      taxableValue = round2(grossAfterDisc / (1 + gstRate / 100));
      totalTax = round2(grossAfterDisc - taxableValue);
    } else {
      taxableValue = round2(grossAfterDisc);
      totalTax = round2((taxableValue * gstRate) / 100);
    }

    let cgstRate = 0;
    let sgstRate = 0;
    let igstRate = 0;
    let cgstAmount = 0;
    let sgstAmount = 0;
    let igstAmount = 0;

    if (gstRate > 0) {
      if (isInterState) {
        igstRate = gstRate;
        igstAmount = totalTax;
      } else {
        cgstRate = gstRate / 2;
        sgstRate = gstRate / 2;
        cgstAmount = round2(totalTax / 2);
        sgstAmount = round2(totalTax - cgstAmount);
      }
    }

    const lineTotal = round2(taxableValue + totalTax);

    totalQuantity += qty;
    subTotalTaxable = round2(subTotalTaxable + taxableValue);
    totalCgst = round2(totalCgst + cgstAmount);
    totalSgst = round2(totalSgst + sgstAmount);
    totalIgst = round2(totalIgst + igstAmount);

    const hsnKey = item.hsn.trim() || 'N/A';
    const existingHsn = hsnMap.get(hsnKey) ?? {
      hsn: hsnKey,
      taxableValue: 0,
      cgstAmount: 0,
      sgstAmount: 0,
      igstAmount: 0,
      totalTax: 0,
    };
    existingHsn.taxableValue = round2(existingHsn.taxableValue + taxableValue);
    existingHsn.cgstAmount = round2(existingHsn.cgstAmount + cgstAmount);
    existingHsn.sgstAmount = round2(existingHsn.sgstAmount + sgstAmount);
    existingHsn.igstAmount = round2(existingHsn.igstAmount + igstAmount);
    existingHsn.totalTax = round2(existingHsn.totalTax + totalTax);
    hsnMap.set(hsnKey, existingHsn);

    return {
      ...item,
      taxableValue,
      cgstRate,
      cgstAmount,
      sgstRate,
      sgstAmount,
      igstRate,
      igstAmount,
      totalTax,
      lineTotal,
    };
  });

  const totalTax = round2(totalCgst + totalSgst + totalIgst);
  const rawTotal = round2(subTotalTaxable + totalTax);
  const grandTotal = invoice.roundOffEnabled ? Math.round(rawTotal) : rawTotal;
  const roundOff = round2(grandTotal - rawTotal);
  const receivedAmount = Math.max(0, round2(Number(invoice.receivedAmount) || 0));
  const balance = round2(grandTotal - receivedAmount);

  return {
    items: calculatedItems,
    isInterState,
    totalQuantity,
    subTotalTaxable,
    totalCgst,
    totalSgst,
    totalIgst,
    totalTax,
    rawTotal,
    roundOff,
    grandTotal,
    receivedAmount,
    balance,
    amountInWords: numberToIndianWords(grandTotal),
    hsnSummary: Array.from(hsnMap.values()),
  };
}

export interface DistributeResult {
  items: LineItem[];
  error?: string;
}

export function distributeAmountAcrossItems(
  items: LineItem[],
  lockedIds: Set<string>,
  targetTotal: number,
  enableGst: boolean,
  taxMode: 'exclusive' | 'inclusive'
): DistributeResult {
  if (targetTotal <= 0) {
    return { items, error: 'Please enter a total amount greater than 0.' };
  }

  const unlocked = items.filter(
    (it) => !lockedIds.has(it.id) && (Number(it.quantity) || 0) > 0
  );

  if (unlocked.length === 0) {
    return {
      items,
      error: 'Unlock at least one item (with Qty > 0) to distribute the amount.',
    };
  }

  let lockedSum = 0;
  for (const item of items) {
    if (!lockedIds.has(item.id)) continue;
    const qty = Math.max(0, Number(item.quantity) || 0);
    const rate = Math.max(0, Number(item.rate) || 0);
    const gst = enableGst ? Math.max(0, Number(item.gstRate) || 0) : 0;
    const gross = qty * rate;
    const lineTotal =
      taxMode === 'exclusive' && enableGst
        ? round2(gross + round2((gross * gst) / 100))
        : round2(gross);
    lockedSum = round2(lockedSum + lineTotal);
  }

  const remaining = round2(targetTotal - lockedSum);
  if (remaining < 0) {
    return {
      items,
      error: `Fixed items total (₹${formatINR(lockedSum)}) is already higher than ₹${formatINR(targetTotal)}.`,
    };
  }

  const perItemShare = round2(remaining / unlocked.length);
  const shareMap = new Map<string, number>();
  let allocated = 0;

  unlocked.forEach((it, idx) => {
    if (idx === unlocked.length - 1) {
      shareMap.set(it.id, round2(remaining - allocated));
    } else {
      shareMap.set(it.id, perItemShare);
      allocated = round2(allocated + perItemShare);
    }
  });

  const updated = items.map((item) => {
    if (!shareMap.has(item.id)) return item;
    const targetLineTotal = shareMap.get(item.id)!;
    const qty = Math.max(1, Number(item.quantity) || 1);
    const gst = enableGst ? Math.max(0, Number(item.gstRate) || 0) : 0;

    let newRate = 0;
    if (taxMode === 'exclusive' && enableGst && gst > 0) {
      const taxable = targetLineTotal / (1 + gst / 100);
      newRate = round2(taxable / qty);
    } else {
      newRate = round2(targetLineTotal / qty);
    }

    return {
      ...item,
      discountPercent: 0,
      rate: newRate,
    };
  });

  return { items: updated };
}

export function generateRandomBillNumber(prefix = ''): string {
  const num = Math.floor(100 + Math.random() * 8900); // 100 - 9999
  if (prefix.trim()) {
    return `${prefix.trim()}${num}`;
  }
  const formats = [
    () => `${num}`,
    () => `INV-${num}`,
    () => `BILL-${Math.floor(100 + Math.random() * 899)}`,
    () => `26-27/${num}`,
  ];
  const pick = formats[Math.floor(Math.random() * formats.length)];
  return pick();
}
