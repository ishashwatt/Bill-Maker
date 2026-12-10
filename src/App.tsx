import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Calculator,
  CreditCard,
  Dices,
  FilePlus2,
  FileText,
  Layers,
  Lock,
  Package,
  Plus,
  Printer,
  Settings2,
  Shuffle,
  Trash2,
  Unlock,
  User,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  DEFAULT_CUSTOMER,
  DEFAULT_INVOICE,
  DEFAULT_SHOPS,
} from './data/defaultShops';
import { GST_SLABS } from './data/hsnCatalog';
import type {
  CustomerDetails,
  InvoiceData,
  LineItem,
  ShopProfile,
  TemplateId,
} from './types/invoice';
import {
  calculateInvoiceTotals,
  distributeAmountAcrossItems,
  formatINR,
  generateRandomBillNumber,
  INDIAN_STATES,
  validateGstin,
} from './utils/gst';
import { TEMPLATE_OPTIONS, TemplateRenderer } from './components/TemplateRenderer';
import { ShopProfileModal } from './components/ShopProfileModal';
import { CustomSelect, type SelectOption } from './components/ui/CustomSelect';
import { AccordionSection } from './components/ui/AccordionSection';

const STORAGE_KEY_SHOPS = 'bill_maker_shops_v1';

function loadInitialShops(): ShopProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SHOPS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_SHOPS;
}

const PAYMENT_MODE_OPTIONS: SelectOption[] = [
  { value: 'UPI / Cash', label: 'UPI / Cash' },
  { value: 'UPI', label: 'UPI' },
  { value: 'Cash', label: 'Cash' },
  { value: 'Bank Transfer / NEFT', label: 'Bank Transfer / NEFT' },
  { value: 'Card', label: 'Card' },
  { value: 'Credit / Due', label: 'Credit / Due' },
];

const GST_SLAB_OPTIONS: SelectOption[] = GST_SLABS.map((s) => ({
  value: String(s),
  label: `${s}% GST`,
}));

const STATE_OPTIONS: SelectOption[] = Object.values(INDIAN_STATES).map(
  (name) => ({
    value: name,
    label: name,
  })
);

export function App() {
  const [shops, setShops] = useState<ShopProfile[]>(loadInitialShops);
  const [activeShopId, setActiveShopId] = useState<string>(
    () => loadInitialShops()[0].id
  );
  const [templateId, setTemplateId] = useState<TemplateId>(
    () => loadInitialShops()[0].defaultTemplate
  );

  const [customer, setCustomer] = useState<CustomerDetails>(DEFAULT_CUSTOMER);
  const [invoice, setInvoice] = useState<InvoiceData>(() => ({
    ...DEFAULT_INVOICE,
    invoiceNo: generateRandomBillNumber(loadInitialShops()[0].invoicePrefix),
  }));
  const [previewZoom, setPreviewZoom] = useState<number>(0.76);
  const [showShopModal, setShowShopModal] = useState(false);

  // Amount Distributor state
  const [showDistributor, setShowDistributor] = useState(false);
  const [targetBillTotal, setTargetBillTotal] = useState<string>('');
  const [lockedItemIds, setLockedItemIds] = useState<Set<string>>(
    () => new Set()
  );
  const [distError, setDistError] = useState<string>('');

  const activeShop = useMemo(
    () => shops.find((s) => s.id === activeShopId) ?? shops[0],
    [shops, activeShopId]
  );

  const shopOptions: SelectOption[] = useMemo(
    () =>
      shops.map((s) => ({
        value: s.id,
        label: s.shopName || 'Untitled Shop',
        sublabel: s.gstin ? `GSTIN: ${s.gstin}` : 'No GSTIN',
      })),
    [shops]
  );

  const templateOptions: SelectOption<TemplateId>[] = useMemo(
    () =>
      TEMPLATE_OPTIONS.map((t) => ({
        value: t.id,
        label: t.name,
        sublabel: t.description,
      })),
    []
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SHOPS, JSON.stringify(shops));
    } catch {
      // ignore
    }
  }, [shops]);

  const handleSelectShop = (shopId: string) => {
    setActiveShopId(shopId);
    const found = shops.find((s) => s.id === shopId);
    if (found) {
      setTemplateId(found.defaultTemplate);
      setInvoice((prev) => ({
        ...prev,
        invoiceNo: generateRandomBillNumber(found.invoicePrefix),
        placeOfSupply: found.stateName || prev.placeOfSupply,
      }));
    }
  };

  const handleSaveShops = (updated: ShopProfile[], selectId?: string) => {
    setShops(updated);
    if (selectId) {
      setActiveShopId(selectId);
      const found = updated.find((s) => s.id === selectId);
      if (found) {
        setTemplateId(found.defaultTemplate);
      }
    }
  };

  const handleCycleTemplate = () => {
    const idx = TEMPLATE_OPTIONS.findIndex((t) => t.id === templateId);
    const next = TEMPLATE_OPTIONS[(idx + 1) % TEMPLATE_OPTIONS.length];
    setTemplateId(next.id);
  };

  const totals = useMemo(
    () => calculateInvoiceTotals(activeShop, customer, invoice),
    [activeShop, customer, invoice]
  );

  const custGstCheck = validateGstin(customer.gstin);

  const handleCustomerGstin = (val: string) => {
    const upper = val.toUpperCase();
    const check = validateGstin(upper);
    setCustomer((prev) => ({
      ...prev,
      gstin: upper,
      stateCode: check.stateCode || prev.stateCode,
      stateName: check.stateName || prev.stateName,
    }));
    if (check.stateName) {
      setInvoice((prev) => ({ ...prev, placeOfSupply: check.stateName }));
    }
  };

  const addLineItem = () => {
    const newItem: LineItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: '',
      hsn: '',
      quantity: 1,
      unit: 'Nos',
      rate: 0,
      discountPercent: 0,
      gstRate: 18,
    };
    setInvoice((prev) => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const updateLineItem = (id: string, patch: Partial<LineItem>) => {
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    }));
  };

  const removeLineItem = (id: string) => {
    setLockedItemIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setInvoice((prev) => ({
      ...prev,
      items:
        prev.items.length > 1
          ? prev.items.filter((it) => it.id !== id)
          : prev.items,
    }));
  };

  const toggleLockItem = (id: string) => {
    setLockedItemIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDistribute = () => {
    setDistError('');
    const target = Number(targetBillTotal);
    const res = distributeAmountAcrossItems(
      invoice.items,
      lockedItemIds,
      target,
      invoice.enableGst,
      invoice.taxMode
    );
    if (res.error) {
      setDistError(res.error);
      return;
    }
    setInvoice((prev) => ({
      ...prev,
      roundOffEnabled: true,
      items: res.items,
    }));
  };

  const handleNewBill = () => {
    handleCycleTemplate();
    setLockedItemIds(new Set());
    setTargetBillTotal('');
    setDistError('');
    setCustomer({
      name: '',
      phone: '',
      address: '',
      gstin: '',
      stateCode: activeShop.stateCode,
      stateName: activeShop.stateName,
    });
    setInvoice({
      invoiceNo: generateRandomBillNumber(activeShop.invoicePrefix),
      invoiceDate: new Date().toISOString().slice(0, 10),
      placeOfSupply: activeShop.stateName,
      taxMode: 'exclusive',
      enableGst: true,
      roundOffEnabled: true,
      receivedAmount: 0,
      paymentMode: 'UPI / Cash',
      notes: '',
      items: [
        {
          id: `item-${Date.now()}`,
          name: '',
          hsn: '',
          quantity: 1,
          unit: 'Nos',
          rate: 0,
          discountPercent: 0,
          gstRate: 18,
        },
      ],
    });
  };

  const activeTemplateMeta = TEMPLATE_OPTIONS.find((t) => t.id === templateId);

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900">
      {/* Modern Glassmorphic Navbar */}
      <header className="no-print sticky top-0 z-40 h-[58px] bg-white/85 backdrop-blur-xl border-b border-zinc-200/80 px-4 lg:px-6 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-zinc-950 text-white flex items-center justify-center shadow-sm">
            <FileText className="w-4 h-4" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold tracking-tight text-zinc-950">
              Bill Maker
            </span>
          </div>
        </div>

        {/* Center/Right Controls */}
        <div className="flex items-center gap-2.5 flex-wrap justify-end">
          {/* Shop Dropdown + Manage */}
          <div className="flex items-center gap-1.5">
            <CustomSelect
              value={activeShop.id}
              options={shopOptions}
              onChange={handleSelectShop}
              icon={<Building2 className="w-3.5 h-3.5 text-indigo-600" />}
              className="w-[185px] sm:w-[215px]"
            />
            <button
              type="button"
              onClick={() => setShowShopModal(true)}
              className="px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 text-[11px] font-semibold text-zinc-700 transition-colors cursor-pointer"
            >
              Shops
            </button>
          </div>

          <div className="hidden md:block h-5 w-px bg-zinc-200" />

          {/* Bill Design Dropdown + Shuffle */}
          <div className="flex items-center gap-1.5">
            <CustomSelect
              value={templateId}
              options={templateOptions}
              onChange={(v) => setTemplateId(v)}
              icon={<Layers className="w-3.5 h-3.5 text-zinc-500" />}
              className="w-[175px] sm:w-[195px]"
              align="right"
            />
            <button
              type="button"
              onClick={handleCycleTemplate}
              className="p-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-600 transition-colors cursor-pointer"
              title="Switch to another bill design"
            >
              <Shuffle className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="hidden md:block h-5 w-px bg-zinc-200" />

          {/* Actions */}
          <button
            type="button"
            onClick={handleNewBill}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700 text-xs font-semibold transition-colors cursor-pointer"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New Bill</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / PDF</span>
          </button>
        </div>
      </header>

      {/* Main Split Studio */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Sidebar Editor */}
        <aside className="no-print lg:col-span-5 xl:col-span-5 bg-zinc-50/90 border-r border-zinc-200/80 p-4 space-y-3 overflow-y-auto lg:max-h-[calc(100vh-58px)]">
          {/* 1. Bill & Tax Settings */}
          <AccordionSection
            title="Bill & Tax Settings"
            subtitle={`Bill #${invoice.invoiceNo} • ${invoice.enableGst ? 'GST Enabled' : 'Non-GST'}`}
            icon={<Settings2 className="w-3.5 h-3.5" />}
            defaultOpen={true}
            badge={
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                  !invoice.enableGst
                    ? 'bg-zinc-100 text-zinc-600 border-zinc-200'
                    : totals.isInterState
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}
              >
                {!invoice.enableGst
                  ? 'No GST'
                  : totals.isInterState
                    ? 'IGST'
                    : 'CGST + SGST'}
              </span>
            }
          >
            <div className="grid grid-cols-3 gap-2.5 text-xs pt-2">
              <div>
                <label className="block text-[11px] font-medium text-zinc-500 mb-1">
                  Bill / Invoice No.
                </label>
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={invoice.invoiceNo}
                    onChange={(e) =>
                      setInvoice((p) => ({ ...p, invoiceNo: e.target.value }))
                    }
                    className="w-full px-2.5 py-1.5 border border-zinc-200 rounded-lg bg-white text-xs focus:outline-none focus:border-zinc-900"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setInvoice((p) => ({
                        ...p,
                        invoiceNo: generateRandomBillNumber(
                          activeShop.invoicePrefix
                        ),
                      }))
                    }
                    className="p-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-600 shrink-0 cursor-pointer"
                    title="Generate random bill/invoice number"
                  >
                    <Dices className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-500 mb-1">
                  Bill Date
                </label>
                <input
                  type="date"
                  value={invoice.invoiceDate}
                  onChange={(e) =>
                    setInvoice((p) => ({ ...p, invoiceDate: e.target.value }))
                  }
                  className="w-full px-2.5 py-1.5 border border-zinc-200 rounded-lg bg-white text-xs focus:outline-none focus:border-zinc-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-500 mb-1">
                  Customer State
                </label>
                <CustomSelect
                  value={invoice.placeOfSupply}
                  options={STATE_OPTIONS}
                  onChange={(val) =>
                    setInvoice((p) => ({ ...p, placeOfSupply: val }))
                  }
                  align="right"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={invoice.enableGst}
                  onChange={(e) =>
                    setInvoice((p) => ({ ...p, enableGst: e.target.checked }))
                  }
                  className="w-3.5 h-3.5 rounded border-zinc-300 accent-zinc-900"
                />
                <span className="font-medium text-zinc-700">Add GST</span>
              </label>

              {invoice.enableGst && (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-zinc-500">
                    Price includes GST?
                  </span>
                  <div className="inline-flex rounded-lg bg-zinc-100 p-0.5 border border-zinc-200 text-[11px]">
                    <button
                      type="button"
                      onClick={() =>
                        setInvoice((p) => ({ ...p, taxMode: 'exclusive' }))
                      }
                      className={`px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer ${
                        invoice.taxMode === 'exclusive'
                          ? 'bg-white text-zinc-900 shadow-2xs'
                          : 'text-zinc-500 hover:text-zinc-800'
                      }`}
                    >
                      No (+GST)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setInvoice((p) => ({ ...p, taxMode: 'inclusive' }))
                      }
                      className={`px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer ${
                        invoice.taxMode === 'inclusive'
                          ? 'bg-white text-zinc-900 shadow-2xs'
                          : 'text-zinc-500 hover:text-zinc-800'
                      }`}
                    >
                      Yes (Included)
                    </button>
                  </div>
                </div>
              )}
            </div>
          </AccordionSection>

          {/* 2. Customer Details */}
          <AccordionSection
            title="Customer Details"
            subtitle={customer.name || 'Walk-in / Cash Customer'}
            icon={<User className="w-3.5 h-3.5" />}
            defaultOpen={false}
          >
            <div className="grid grid-cols-2 gap-2.5 text-xs pt-2">
              <div>
                <label className="block text-[11px] font-medium text-zinc-500 mb-1">
                  Customer Name
                </label>
                <input
                  type="text"
                  value={customer.name}
                  onChange={(e) =>
                    setCustomer((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="Customer Name"
                  className="w-full px-2.5 py-1.5 border border-zinc-200 rounded-lg bg-white focus:outline-none focus:border-zinc-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-500 mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={customer.phone}
                  onChange={(e) =>
                    setCustomer((p) => ({ ...p, phone: e.target.value }))
                  }
                  placeholder="Phone Number"
                  className="w-full px-2.5 py-1.5 border border-zinc-200 rounded-lg bg-white focus:outline-none focus:border-zinc-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-500 mb-1">
                  Address (Optional)
                </label>
                <input
                  type="text"
                  value={customer.address}
                  onChange={(e) =>
                    setCustomer((p) => ({ ...p, address: e.target.value }))
                  }
                  placeholder="City / Area"
                  className="w-full px-2.5 py-1.5 border border-zinc-200 rounded-lg bg-white focus:outline-none focus:border-zinc-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-500 mb-1">
                  Customer GSTIN (Optional)
                </label>
                <input
                  type="text"
                  maxLength={15}
                  value={customer.gstin}
                  onChange={(e) => handleCustomerGstin(e.target.value)}
                  placeholder="15-digit GSTIN"
                  className="w-full px-2.5 py-1.5 border border-zinc-200 rounded-lg bg-white font-mono uppercase focus:outline-none focus:border-zinc-900"
                />
                {customer.gstin && !custGstCheck.valid && (
                  <p className="text-[11px] text-amber-700 mt-0.5">
                    {custGstCheck.error}
                  </p>
                )}
              </div>
            </div>
          </AccordionSection>

          {/* 3. Items & Auto-Split */}
          <AccordionSection
            title="Items & Pricing"
            subtitle={`${invoice.items.length} item${invoice.items.length === 1 ? '' : 's'} • ₹${formatINR(totals.grandTotal)}`}
            icon={<Package className="w-3.5 h-3.5" />}
            defaultOpen={true}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowDistributor((v) => !v)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border transition-colors ${
                  showDistributor
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                <Calculator className="w-3.5 h-3.5" /> Split Total Amount
              </button>
              <button
                type="button"
                onClick={addLineItem}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Add Item
              </button>
            </div>

            {showDistributor && (
              <div className="p-3 rounded-xl bg-amber-50/90 border border-amber-200 space-y-2 text-xs">
                <div className="font-semibold text-amber-950">
                  Auto-Distribute Total Bill Amount
                </div>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  Enter your target bill total. Click <strong>Fixed</strong> on
                  any item whose unit price you already know, and we will
                  calculate exact prices + GST for the rest.
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={targetBillTotal}
                    onChange={(e) => setTargetBillTotal(e.target.value)}
                    placeholder="Target Total Amount (₹)"
                    className="flex-1 px-2.5 py-1.5 border border-amber-300 rounded-lg bg-white focus:outline-none focus:border-amber-600"
                  />
                  <button
                    type="button"
                    onClick={handleDistribute}
                    className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-semibold hover:bg-amber-700 cursor-pointer transition-colors"
                  >
                    Calculate
                  </button>
                </div>
                {distError && (
                  <p className="text-[11px] text-red-700 font-medium">
                    {distError}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2.5">
              {totals.items.map((item, idx) => {
                const isLocked = lockedItemIds.has(item.id);
                return (
                  <div
                    key={item.id}
                    className={`p-3 rounded-xl border space-y-2.5 text-xs transition-colors ${
                      isLocked
                        ? 'border-amber-300 bg-amber-50/30'
                        : 'border-zinc-200/90 bg-zinc-50/60'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-zinc-400 w-4">
                        {idx + 1}.
                      </span>
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) =>
                          updateLineItem(item.id, { name: e.target.value })
                        }
                        placeholder="Product / Item Name"
                        className="flex-1 px-2.5 py-1.5 border border-zinc-200 rounded-lg bg-white font-medium focus:outline-none focus:border-zinc-900"
                      />
                      {showDistributor && (
                        <button
                          type="button"
                          onClick={() => toggleLockItem(item.id)}
                          className={`px-2 py-1 rounded-lg border flex items-center gap-1 text-[11px] cursor-pointer ${
                            isLocked
                              ? 'bg-amber-100 border-amber-400 text-amber-900 font-semibold'
                              : 'bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-100'
                          }`}
                        >
                          {isLocked ? (
                            <>
                              <Lock className="w-3 h-3" /> Fixed
                            </>
                          ) : (
                            <>
                              <Unlock className="w-3 h-3" /> Auto
                            </>
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeLineItem(item.id)}
                        className="p-1.5 text-zinc-400 hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer transition-colors"
                        title="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-5 gap-2 pl-6 items-end">
                      <div>
                        <label className="block text-[10px] font-medium text-zinc-500 mb-1">
                          Qty
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={item.quantity}
                          onChange={(e) =>
                            updateLineItem(item.id, {
                              quantity: Number(e.target.value),
                            })
                          }
                          className="w-full px-2 py-1.5 border border-zinc-200 rounded-lg bg-white text-[11px] focus:outline-none focus:border-zinc-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-zinc-500 mb-1">
                          Unit
                        </label>
                        <input
                          type="text"
                          value={item.unit}
                          onChange={(e) =>
                            updateLineItem(item.id, { unit: e.target.value })
                          }
                          className="w-full px-2 py-1.5 border border-zinc-200 rounded-lg bg-white text-[11px] focus:outline-none focus:border-zinc-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-zinc-500 mb-1">
                          Unit Price (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={item.rate}
                          onChange={(e) =>
                            updateLineItem(item.id, {
                              rate: Number(e.target.value),
                            })
                          }
                          className="w-full px-2 py-1.5 border border-zinc-200 rounded-lg bg-white text-[11px] focus:outline-none focus:border-zinc-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-zinc-500 mb-1">
                          GST %
                        </label>
                        <CustomSelect
                          disabled={!invoice.enableGst}
                          value={String(item.gstRate)}
                          options={GST_SLAB_OPTIONS}
                          onChange={(val) =>
                            updateLineItem(item.id, { gstRate: Number(val) })
                          }
                          align="right"
                        />
                      </div>
                      <div className="text-right pb-1">
                        <div className="text-[10px] text-zinc-400">Amount</div>
                        <div className="font-bold text-zinc-900 text-[11.5px]">
                          ₹{formatINR(item.lineTotal)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </AccordionSection>

          {/* 4. Payment & Total */}
          <AccordionSection
            title="Payment & Summary"
            subtitle={`Total: ₹${formatINR(totals.grandTotal)} • ${invoice.paymentMode || 'Cash'}`}
            icon={<CreditCard className="w-3.5 h-3.5" />}
            defaultOpen={false}
          >
            <div className="text-xs pt-2">
              <label className="block text-[11px] font-medium text-zinc-500 mb-1">
                Payment Mode
              </label>
              <CustomSelect
                value={invoice.paymentMode}
                options={PAYMENT_MODE_OPTIONS}
                onChange={(val) =>
                  setInvoice((p) => ({ ...p, paymentMode: val }))
                }
              />
            </div>

            <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-sm font-bold text-zinc-950">
              <span>Grand Total</span>
              <span>₹ {formatINR(totals.grandTotal)}</span>
            </div>
          </AccordionSection>
        </aside>

        {/* Right A4 Studio Canvas */}
        <section className="print-container studio-canvas lg:col-span-7 xl:col-span-7 p-4 lg:p-8 overflow-auto lg:max-h-[calc(100vh-58px)] flex flex-col items-center relative">
          {/* Floating Studio Toolbar */}
          <div className="no-print mb-4 flex items-center gap-3 bg-white/90 backdrop-blur-md px-3.5 py-1.5 rounded-full shadow-sm border border-zinc-200/80 text-xs">
            <span className="text-[11px] font-semibold text-zinc-500 pr-2 border-r border-zinc-200">
              {activeTemplateMeta?.name}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  setPreviewZoom((z) => Math.max(0.5, +(z - 0.08).toFixed(2)))
                }
                className="p-1 text-zinc-500 hover:text-zinc-900 cursor-pointer rounded-full hover:bg-zinc-100"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="font-semibold text-zinc-800 w-11 text-center tabular-nums">
                {Math.round(previewZoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() =>
                  setPreviewZoom((z) => Math.min(1.15, +(z + 0.08).toFixed(2)))
                }
                className="p-1 text-zinc-500 hover:text-zinc-900 cursor-pointer rounded-full hover:bg-zinc-100"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* A4 Sheet Wrapper */}
          <div
            className="print-zoom-wrapper shadow-[0_20px_50px_rgba(0,0,0,0.12)] ring-1 ring-black/5 origin-top transition-transform duration-150"
            style={{
              transform: `scale(${previewZoom})`,
              marginBottom: `${(previewZoom - 1) * 297}mm`,
            }}
          >
            <TemplateRenderer
              templateId={templateId}
              shop={activeShop}
              customer={customer}
              invoice={invoice}
              totals={totals}
            />
          </div>
        </section>
      </main>

      {showShopModal && (
        <ShopProfileModal
          shops={shops}
          activeShopId={activeShop.id}
          onSaveShops={handleSaveShops}
          onClose={() => setShowShopModal(false)}
        />
      )}
    </div>
  );
}

export default App;
