import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { HSN_CATALOG, type HsnEntry } from '../data/hsnCatalog';

interface HsnPickerModalProps {
  onSelect: (entry: HsnEntry) => void;
  onClose: () => void;
}

export const HsnPickerModal: React.FC<HsnPickerModalProps> = ({
  onSelect,
  onClose,
}) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return HSN_CATALOG;
    return HSN_CATALOG.filter(
      (e) =>
        e.hsn.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Indian HSN / SAC & GST Rate Lookup
            </h3>
            <p className="text-[11px] text-slate-500">
              Click any item to apply its HSN code, unit, and standard GST slab.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-500 hover:bg-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 border-b border-slate-200">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by item name, HSN code, or category (e.g. camera, 8525, cable, rice)..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {filtered.map((entry, idx) => (
            <button
              key={`${entry.hsn}-${idx}`}
              type="button"
              onClick={() => {
                onSelect(entry);
                onClose();
              }}
              className="w-full text-left px-4 py-2.5 hover:bg-indigo-50 flex items-center justify-between gap-4 cursor-pointer"
            >
              <div>
                <div className="text-xs font-semibold text-slate-900">
                  {entry.description}
                </div>
                <div className="text-[11px] text-slate-500">
                  {entry.category} • Unit: {entry.unit}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px]">
                  HSN {entry.hsn}
                </span>
                <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 font-semibold text-[11px]">
                  {entry.gstRate}% GST
                </span>
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="p-8 text-center text-xs text-slate-500">
              No matching HSN entries found. You can enter the HSN and GST % manually in the table.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
