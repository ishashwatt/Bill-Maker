import React, { useState } from 'react';
import { X, Plus, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import type { ShopProfile, TemplateId } from '../types/invoice';
import { INDIAN_STATES, validateGstin } from '../utils/gst';
import { TEMPLATE_OPTIONS } from './TemplateRenderer';
import { CustomSelect, type SelectOption } from './ui/CustomSelect';

interface ShopProfileModalProps {
  shops: ShopProfile[];
  activeShopId: string;
  onSaveShops: (shops: ShopProfile[], selectId?: string) => void;
  onClose: () => void;
}

const STATE_OPTIONS: SelectOption[] = Object.entries(INDIAN_STATES).map(
  ([code, name]) => ({
    value: code,
    label: `${code} - ${name}`,
  })
);

const TEMPLATE_SELECT_OPTIONS: SelectOption<TemplateId>[] =
  TEMPLATE_OPTIONS.map((t) => ({
    value: t.id,
    label: t.name,
  }));

function createEmptyShop(): ShopProfile {
  return {
    id: `shop-${Date.now()}`,
    shopName: '',
    ownerName: '',
    address: '',
    phone: '',
    email: '',
    gstin: '',
    stateCode: '23',
    stateName: 'Madhya Pradesh',
    invoicePrefix: '',
    nextInvoiceNo: 1,
    defaultTemplate: 'classic-boxed',
    terms: 'Thank you for doing business with us.',
    signatoryLabel: '',
  };
}

export const ShopProfileModal: React.FC<ShopProfileModalProps> = ({
  shops,
  activeShopId,
  onSaveShops,
  onClose,
}) => {
  const [localShops, setLocalShops] = useState<ShopProfile[]>(() =>
    structuredClone(shops)
  );
  const [editingId, setEditingId] = useState<string>(activeShopId);

  const current =
    localShops.find((s) => s.id === editingId) ?? localShops[0];

  const gstCheck = validateGstin(current?.gstin ?? '');

  const updateCurrent = (patch: Partial<ShopProfile>) => {
    setLocalShops((prev) =>
      prev.map((s) => (s.id === current.id ? { ...s, ...patch } : s))
    );
  };

  const handleGstinChange = (val: string) => {
    const upper = val.toUpperCase();
    const res = validateGstin(upper);
    const patch: Partial<ShopProfile> = { gstin: upper };
    if (res.stateCode && res.stateName) {
      patch.stateCode = res.stateCode;
      patch.stateName = res.stateName;
    }
    updateCurrent(patch);
  };

  const handleAddShop = () => {
    const newShop = createEmptyShop();
    setLocalShops((prev) => [...prev, newShop]);
    setEditingId(newShop.id);
  };

  const handleDeleteShop = (id: string) => {
    if (localShops.length <= 1) return;
    const filtered = localShops.filter((s) => s.id !== id);
    setLocalShops(filtered);
    if (editingId === id) {
      setEditingId(filtered[0].id);
    }
  };

  const handleSave = () => {
    onSaveShops(localShops, editingId);
    onClose();
  };

  if (!current) return null;

  return (
    <div className="fixed inset-0 z-50 bg-zinc-950/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden border border-zinc-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-200 bg-zinc-50">
          <div>
            <h2 className="text-sm font-bold text-zinc-950">
              Manage Shops
            </h2>
            <p className="text-[11px] text-zinc-500">
              Add or edit shop details in seconds.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 grid grid-cols-12 overflow-hidden">
          {/* Shop List Sidebar */}
          <div className="col-span-4 border-r border-zinc-200 bg-zinc-50/70 p-3 flex flex-col overflow-y-auto">
            <button
              type="button"
              onClick={handleAddShop}
              className="flex items-center justify-center gap-1.5 w-full py-2 px-3 mb-3 rounded-xl bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Add New Shop
            </button>

            <div className="space-y-1.5">
              {localShops.map((shop) => (
                <div
                  key={shop.id}
                  onClick={() => setEditingId(shop.id)}
                  className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer text-xs transition ${
                    shop.id === current.id
                      ? 'bg-white border-zinc-900 shadow-xs'
                      : 'bg-white/60 border-zinc-200 hover:bg-white'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <div className="font-semibold text-zinc-900 truncate">
                      {shop.shopName || 'New Shop'}
                    </div>
                    <div className="text-[10.5px] text-zinc-500 truncate">
                      {shop.gstin || 'No GSTIN'}
                    </div>
                  </div>
                  {localShops.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteShop(shop.id);
                      }}
                      className="p-1 text-zinc-400 hover:text-red-600 rounded"
                      title="Delete shop"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Simple Shop Edit Form */}
          <div className="col-span-8 p-5 overflow-y-auto space-y-3.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block font-semibold text-zinc-700 mb-1">
                  Shop Name *
                </label>
                <input
                  type="text"
                  value={current.shopName}
                  onChange={(e) => updateCurrent({ shopName: e.target.value })}
                  placeholder="e.g. SHARMA ELECTRONICS"
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">
                  Owner Name (Optional)
                </label>
                <input
                  type="text"
                  value={current.ownerName}
                  onChange={(e) => updateCurrent({ ownerName: e.target.value })}
                  placeholder="Proprietor name"
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={current.phone}
                  onChange={(e) => updateCurrent({ phone: e.target.value })}
                  placeholder="10-digit mobile"
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">
                  GSTIN (Optional)
                </label>
                <input
                  type="text"
                  maxLength={15}
                  value={current.gstin}
                  onChange={(e) => handleGstinChange(e.target.value)}
                  placeholder="15-digit GSTIN"
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg font-mono uppercase focus:outline-none focus:border-zinc-900"
                />
                {current.gstin && (
                  <div
                    className={`mt-1 flex items-center gap-1 text-[10.5px] ${
                      gstCheck.valid ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {gstCheck.valid ? (
                      <>
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Valid • {gstCheck.stateName}</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-3 h-3" />
                        <span>{gstCheck.error}</span>
                      </>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">
                  State
                </label>
                <CustomSelect
                  value={current.stateCode}
                  options={STATE_OPTIONS}
                  onChange={(code) =>
                    updateCurrent({
                      stateCode: code,
                      stateName: INDIAN_STATES[code] ?? '',
                    })
                  }
                  align="right"
                />
              </div>

              <div className="col-span-2">
                <label className="block font-semibold text-zinc-700 mb-1">
                  Default Bill Design
                </label>
                <CustomSelect
                  value={current.defaultTemplate}
                  options={TEMPLATE_SELECT_OPTIONS}
                  onChange={(val) =>
                    updateCurrent({ defaultTemplate: val })
                  }
                />
              </div>

              <div className="col-span-2">
                <label className="block font-semibold text-zinc-700 mb-1">
                  Shop Address
                </label>
                <textarea
                  rows={2}
                  value={current.address}
                  onChange={(e) => updateCurrent({ address: e.target.value })}
                  placeholder="Shop No, Market, City"
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>

              <div className="col-span-2">
                <label className="block font-semibold text-zinc-700 mb-1">
                  Terms (Footer Note)
                </label>
                <input
                  type="text"
                  value={current.terms}
                  onChange={(e) => updateCurrent({ terms: e.target.value })}
                  placeholder="Thank you for doing business with us."
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-5 py-3 border-t border-zinc-200 bg-zinc-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-zinc-300 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-1.5 rounded-lg bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 cursor-pointer"
          >
            Save & Use Shop
          </button>
        </div>
      </div>
    </div>
  );
};
