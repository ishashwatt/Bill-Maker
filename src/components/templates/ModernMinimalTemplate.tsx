import React from 'react';
import type { InvoiceTemplateProps } from './ClassicBoxedTemplate';
import { formatDateDDMMYYYY, formatINR } from '../../utils/gst';

export const ModernMinimalTemplate: React.FC<InvoiceTemplateProps> = ({
  shop,
  customer,
  invoice,
  totals,
}) => {
  return (
    <div className="invoice-sheet font-sans text-slate-800 bg-white p-[14mm] text-[11px] leading-[1.45]">
      <div className="h-1.5 w-full bg-teal-800 rounded-sm mb-6" />

      {/* Header */}
      <div className="flex justify-between items-start gap-6 pb-5 border-b border-slate-200">
        <div className="max-w-[60%]">
          <h1 className="text-[20px] font-extrabold tracking-tight text-teal-950 uppercase">
            {shop.shopName || 'YOUR BUSINESS'}
          </h1>
          {shop.ownerName && (
            <div className="text-[11px] font-semibold text-slate-600 mt-0.5">
              {shop.ownerName}
            </div>
          )}
          {shop.address && (
            <div className="text-[10.5px] text-slate-600 mt-1 whitespace-pre-line">
              {shop.address}
            </div>
          )}
          {shop.phone && (
            <div className="mt-1.5 text-[10.5px] text-slate-700">
              Ph: {shop.phone}
            </div>
          )}
          {shop.gstin && (
            <div className="inline-block mt-2 px-2.5 py-0.5 bg-teal-50 text-teal-900 font-semibold rounded text-[10.5px] border border-teal-200">
              GSTIN: {shop.gstin}
            </div>
          )}
        </div>

        <div className="text-right">
          <div className="text-[22px] font-light tracking-widest text-teal-800 uppercase">
            {invoice.enableGst ? 'Tax Invoice' : 'Invoice'}
          </div>
          <div className="mt-2.5 space-y-1 text-[11px]">
            <div>
              <span className="text-slate-500">Bill No:</span>{' '}
              <span className="font-bold text-slate-900">{invoice.invoiceNo}</span>
            </div>
            <div>
              <span className="text-slate-500">Date:</span>{' '}
              <span className="font-semibold">
                {formatDateDDMMYYYY(invoice.invoiceDate)}
              </span>
            </div>
            {invoice.paymentMode && (
              <div>
                <span className="text-slate-500">Payment:</span>{' '}
                <span className="font-medium">{invoice.paymentMode}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Customer Block */}
      <div className="py-4">
        <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 flex justify-between items-start gap-4">
          <div>
            <div className="text-[9.5px] uppercase tracking-wider font-bold text-teal-800 mb-1">
              Billed To
            </div>
            <div className="font-bold text-[13px] text-slate-900 uppercase">
              {customer.name || 'Cash Customer'}
            </div>
            {customer.address && (
              <div className="text-[10.5px] text-slate-600 mt-0.5 whitespace-pre-line">
                {customer.address}
              </div>
            )}
          </div>
          <div className="text-right text-[10.5px] text-slate-700 space-y-0.5">
            {customer.phone && <div>Phone: {customer.phone}</div>}
            {customer.gstin && (
              <div className="font-semibold">GSTIN: {customer.gstin}</div>
            )}
          </div>
        </div>
      </div>

      {/* Line Items */}
      <table className="w-full border-collapse mt-1">
        <thead>
          <tr className="bg-teal-800 text-white text-[10px] uppercase tracking-wider">
            <th className="py-2 px-2.5 text-left w-[30px]">#</th>
            <th className="py-2 px-2.5 text-left">Item Description</th>
            <th className="py-2 px-2 text-right w-[68px]">Qty</th>
            <th className="py-2 px-2 text-right w-[90px]">Rate (₹)</th>
            {invoice.enableGst && (
              <th className="py-2 px-2 text-right w-[55px]">GST</th>
            )}
            <th className="py-2 px-2.5 text-right w-[100px]">Amount (₹)</th>
          </tr>
        </thead>
        <tbody>
          {totals.items.map((item, idx) => (
            <tr
              key={item.id}
              className={`border-b border-slate-200 ${
                idx % 2 === 1 ? 'bg-slate-50/70' : ''
              }`}
            >
              <td className="py-2 px-2.5 text-slate-500">{idx + 1}</td>
              <td className="py-2 px-2.5 font-medium text-slate-900 uppercase">
                {item.name || 'Item'}
              </td>
              <td className="py-2 px-2 text-right">
                {item.quantity} {item.unit}
              </td>
              <td className="py-2 px-2 text-right">₹ {formatINR(item.rate)}</td>
              {invoice.enableGst && (
                <td className="py-2 px-2 text-right">{item.gstRate}%</td>
              )}
              <td className="py-2 px-2.5 text-right font-semibold text-slate-900">
                ₹ {formatINR(item.lineTotal)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals & Words */}
      <div className="grid grid-cols-12 gap-6 mt-6">
        <div className="col-span-7 space-y-3">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <div className="text-[9.5px] uppercase font-bold text-slate-500">
              Amount in Words
            </div>
            <div className="text-[11px] font-semibold text-slate-900 mt-0.5">
              {totals.amountInWords}
            </div>
          </div>

          <div className="text-[10px] text-slate-600">
            <div className="font-bold text-slate-800 mb-0.5">
              Terms & Conditions
            </div>
            <div className="whitespace-pre-line">
              {shop.terms || 'Thank you for your business.'}
            </div>
          </div>
        </div>

        <div className="col-span-5">
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <div className="flex justify-between px-3 py-1.5 border-b border-slate-100">
              <span className="text-slate-600">Sub Total</span>
              <span className="font-medium">
                ₹ {formatINR(totals.subTotalTaxable)}
              </span>
            </div>
            {invoice.enableGst && !totals.isInterState && (
              <>
                <div className="flex justify-between px-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-600">CGST</span>
                  <span>₹ {formatINR(totals.totalCgst)}</span>
                </div>
                <div className="flex justify-between px-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-600">SGST</span>
                  <span>₹ {formatINR(totals.totalSgst)}</span>
                </div>
              </>
            )}
            {invoice.enableGst && totals.isInterState && (
              <div className="flex justify-between px-3 py-1.5 border-b border-slate-100">
                <span className="text-slate-600">IGST</span>
                <span>₹ {formatINR(totals.totalIgst)}</span>
              </div>
            )}
            {totals.roundOff !== 0 && (
              <div className="flex justify-between px-3 py-1.5 border-b border-slate-100">
                <span className="text-slate-600">Round Off</span>
                <span>
                  {totals.roundOff > 0 ? '+' : ''}₹ {formatINR(totals.roundOff)}
                </span>
              </div>
            )}
            <div className="flex justify-between px-3 py-2 bg-teal-800 text-white font-bold text-[12.5px]">
              <span>Grand Total</span>
              <span>₹ {formatINR(totals.grandTotal)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
