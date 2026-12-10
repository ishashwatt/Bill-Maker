import React from 'react';
import type { InvoiceTemplateProps } from './ClassicBoxedTemplate';
import { formatDateDDMMYYYY, formatINR } from '../../utils/gst';

export const CompactGstTemplate: React.FC<InvoiceTemplateProps> = ({
  shop,
  customer,
  invoice,
  totals,
}) => {
  return (
    <div className="invoice-sheet font-sans text-neutral-900 bg-white p-[12mm] text-[11px] leading-[1.4]">
      {/* Dark Banner Header */}
      <div className="bg-neutral-900 text-white p-4 rounded-t flex justify-between items-start gap-4">
        <div>
          <div className="text-[18px] font-extrabold uppercase tracking-wide">
            {shop.shopName || 'BUSINESS NAME'}
          </div>
          {shop.address && (
            <div className="text-[10.5px] text-neutral-300 mt-0.5 whitespace-pre-line">
              {shop.address}
            </div>
          )}
          <div className="text-[10.5px] text-neutral-300 mt-1 flex flex-wrap gap-x-4">
            {shop.phone && <span>Ph: {shop.phone}</span>}
            {shop.gstin && (
              <span className="text-white font-semibold">GSTIN: {shop.gstin}</span>
            )}
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-[15px] font-bold uppercase tracking-widest border border-neutral-500 px-3 py-1 rounded">
            {invoice.enableGst ? 'Tax Invoice' : 'Invoice'}
          </div>
          <div className="mt-2 text-[11px] text-neutral-200">
            <div>
              <strong>Bill No:</strong> {invoice.invoiceNo}
            </div>
            <div>
              <strong>Date:</strong> {formatDateDDMMYYYY(invoice.invoiceDate)}
            </div>
          </div>
        </div>
      </div>

      {/* Customer Strip */}
      <div className="border-x border-b border-neutral-300 p-3 bg-neutral-50 flex justify-between items-start gap-4 mb-4">
        <div>
          <div className="text-[9.5px] uppercase font-bold text-neutral-500">
            Customer
          </div>
          <div className="font-bold uppercase text-[12px] text-neutral-900">
            {customer.name || 'Cash Customer'}
          </div>
          {customer.address && (
            <div className="text-[10.5px] text-neutral-600">{customer.address}</div>
          )}
        </div>
        <div className="text-right text-[10.5px] text-neutral-700">
          {customer.phone && <div>Ph: {customer.phone}</div>}
          {customer.gstin && (
            <div className="font-semibold">GSTIN: {customer.gstin}</div>
          )}
          {invoice.paymentMode && <div>Payment: {invoice.paymentMode}</div>}
        </div>
      </div>

      {/* Clean Bordered Table */}
      <table className="w-full border-collapse border border-neutral-300 text-[10.5px]">
        <thead>
          <tr className="bg-neutral-200 border-b border-neutral-300 text-neutral-800">
            <th className="p-2 border-r border-neutral-300 text-left w-[30px]">#</th>
            <th className="p-2 border-r border-neutral-300 text-left">Item</th>
            <th className="p-2 border-r border-neutral-300 text-right w-[65px]">Qty</th>
            <th className="p-2 border-r border-neutral-300 text-right w-[85px]">Rate (₹)</th>
            {invoice.enableGst && (
              <th className="p-2 border-r border-neutral-300 text-right w-[55px]">GST %</th>
            )}
            <th className="p-2 text-right w-[95px]">Total (₹)</th>
          </tr>
        </thead>
        <tbody>
          {totals.items.map((item, idx) => (
            <tr key={item.id} className="border-b border-neutral-200">
              <td className="p-2 border-r border-neutral-300">{idx + 1}</td>
              <td className="p-2 border-r border-neutral-300 font-medium uppercase">
                {item.name || 'Item'}
              </td>
              <td className="p-2 border-r border-neutral-300 text-right">
                {item.quantity} {item.unit}
              </td>
              <td className="p-2 border-r border-neutral-300 text-right">
                {formatINR(item.rate)}
              </td>
              {invoice.enableGst && (
                <td className="p-2 border-r border-neutral-300 text-right">
                  {item.gstRate}%
                </td>
              )}
              <td className="p-2 text-right font-semibold">
                {formatINR(item.lineTotal)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Summary */}
      <div className="grid grid-cols-12 gap-4 mt-4">
        <div className="col-span-7 flex flex-col justify-between">
          <div className="p-2.5 border border-neutral-300 rounded bg-neutral-50">
            <div className="text-[10px] font-bold text-neutral-500 uppercase">
              Amount in Words
            </div>
            <div className="text-[11px] font-semibold mt-0.5">
              {totals.amountInWords}
            </div>
          </div>
          <div className="mt-3 text-[10px] text-neutral-600 whitespace-pre-line">
            <strong className="text-neutral-800">Terms:</strong>{' '}
            {shop.terms || 'Thank you for your business.'}
          </div>
        </div>

        <div className="col-span-5 border border-neutral-300 rounded overflow-hidden">
          <div className="flex justify-between px-2.5 py-1.5 border-b border-neutral-200">
            <span>Sub Total</span>
            <span>₹ {formatINR(totals.subTotalTaxable)}</span>
          </div>
          {invoice.enableGst && !totals.isInterState && (
            <>
              <div className="flex justify-between px-2.5 py-1.5 border-b border-neutral-200">
                <span>CGST</span>
                <span>₹ {formatINR(totals.totalCgst)}</span>
              </div>
              <div className="flex justify-between px-2.5 py-1.5 border-b border-neutral-200">
                <span>SGST</span>
                <span>₹ {formatINR(totals.totalSgst)}</span>
              </div>
            </>
          )}
          {invoice.enableGst && totals.isInterState && (
            <div className="flex justify-between px-2.5 py-1.5 border-b border-neutral-200">
              <span>IGST</span>
              <span>₹ {formatINR(totals.totalIgst)}</span>
            </div>
          )}
          {totals.roundOff !== 0 && (
            <div className="flex justify-between px-2.5 py-1.5 border-b border-neutral-200">
              <span>Round Off</span>
              <span>₹ {formatINR(totals.roundOff)}</span>
            </div>
          )}
          <div className="flex justify-between px-2.5 py-2 bg-neutral-900 text-white font-bold text-[12px]">
            <span>Grand Total</span>
            <span>₹ {formatINR(totals.grandTotal)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
