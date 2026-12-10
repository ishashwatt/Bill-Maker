import React from 'react';
import type { InvoiceTemplateProps } from './ClassicBoxedTemplate';
import { formatDateDDMMYYYY, formatINR } from '../../utils/gst';

export const RetailBillbookTemplate: React.FC<InvoiceTemplateProps> = ({
  shop,
  customer,
  invoice,
  totals,
}) => {
  return (
    <div className="invoice-sheet font-serif text-[#111] bg-white p-[11mm] text-[11px] leading-[1.38]">
      <div className="border-2 border-[#111] p-[2px]">
        <div className="border border-[#111]">
          {/* Top Bar */}
          <div className="flex justify-between items-center px-3 py-1 border-b border-[#111] text-[10px] bg-[#f7f5ee]">
            <span>
              <strong>GSTIN:</strong> {shop.gstin || 'N/A'}
            </span>
            <span className="font-bold uppercase tracking-widest text-[12px]">
              {invoice.enableGst ? 'TAX INVOICE' : 'CASH MEMO'}
            </span>
            <span>Original for Buyer</span>
          </div>

          {/* Masthead */}
          <div className="text-center py-2.5 px-4 border-b border-[#111]">
            <div className="text-[20px] font-bold uppercase tracking-wider">
              {shop.shopName || 'STORE NAME'}
            </div>
            {shop.address && (
              <div className="text-[10.5px] mt-0.5">{shop.address}</div>
            )}
            {shop.phone && (
              <div className="text-[10.5px] mt-0.5">Mob: {shop.phone}</div>
            )}
          </div>

          {/* Customer & Bill No Row */}
          <div className="grid grid-cols-12 border-b border-[#111]">
            <div className="col-span-7 p-2.5 border-r border-[#111] space-y-0.5">
              <div>
                <strong>M/s / Name:</strong>{' '}
                <span className="uppercase font-semibold">
                  {customer.name || 'Cash Customer'}
                </span>
              </div>
              {customer.address && (
                <div>
                  <strong>Address:</strong> {customer.address}
                </div>
              )}
              <div className="flex gap-4">
                {customer.phone && (
                  <span>
                    <strong>Ph:</strong> {customer.phone}
                  </span>
                )}
                {customer.gstin && (
                  <span>
                    <strong>Party GSTIN:</strong> {customer.gstin}
                  </span>
                )}
              </div>
            </div>

            <div className="col-span-5 p-2.5 space-y-0.5">
              <div>
                <strong>Bill No.:</strong> {invoice.invoiceNo}
              </div>
              <div>
                <strong>Date:</strong> {formatDateDDMMYYYY(invoice.invoiceDate)}
              </div>
              {invoice.paymentMode && (
                <div>
                  <strong>Payment:</strong> {invoice.paymentMode}
                </div>
              )}
            </div>
          </div>

          {/* Particulars Table */}
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-[#111] bg-[#f7f5ee] text-[10px]">
                <th className="py-1.5 px-1.5 border-r border-[#111] w-[30px] text-center">
                  Sr.
                </th>
                <th className="py-1.5 px-2 border-r border-[#111] text-left">
                  Particulars
                </th>
                <th className="py-1.5 px-1.5 border-r border-[#111] w-[62px] text-right">
                  Qty
                </th>
                <th className="py-1.5 px-2 border-r border-[#111] w-[84px] text-right">
                  Rate (₹)
                </th>
                {invoice.enableGst && (
                  <th className="py-1.5 px-1.5 border-r border-[#111] w-[48px] text-right">
                    GST%
                  </th>
                )}
                <th className="py-1.5 px-2 w-[94px] text-right">Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              {totals.items.map((item, idx) => (
                <tr key={item.id} className="border-b border-[#ccc]">
                  <td className="py-1.5 px-1.5 border-r border-[#111] text-center">
                    {idx + 1}
                  </td>
                  <td className="py-1.5 px-2 border-r border-[#111] uppercase font-medium">
                    {item.name}
                  </td>
                  <td className="py-1.5 px-1.5 border-r border-[#111] text-right">
                    {item.quantity} {item.unit}
                  </td>
                  <td className="py-1.5 px-2 border-r border-[#111] text-right">
                    {formatINR(item.rate)}
                  </td>
                  {invoice.enableGst && (
                    <td className="py-1.5 px-1.5 border-r border-[#111] text-right">
                      {item.gstRate}%
                    </td>
                  )}
                  <td className="py-1.5 px-2 text-right font-semibold">
                    {formatINR(item.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Bottom Summary */}
          <div className="grid grid-cols-12 border-t border-[#111]">
            <div className="col-span-7 p-2.5 border-r border-[#111] flex flex-col justify-between">
              <div>
                <div className="text-[10px] font-bold uppercase">
                  Rupees in Words:
                </div>
                <div className="text-[11px] italic font-medium mt-0.5">
                  {totals.amountInWords}
                </div>
              </div>

              <div className="mt-4 text-[10px]">
                <div className="font-bold">Terms & Conditions:</div>
                <div className="whitespace-pre-line mt-0.5">
                  {shop.terms || 'Goods once sold will not be taken back.'}
                </div>
              </div>
            </div>

            <div className="col-span-5">
              <div className="flex justify-between px-2.5 py-1 border-b border-[#ccc]">
                <span>Sub Total</span>
                <span>₹ {formatINR(totals.subTotalTaxable)}</span>
              </div>
              {invoice.enableGst && !totals.isInterState && (
                <>
                  <div className="flex justify-between px-2.5 py-1 border-b border-[#ccc]">
                    <span>Add: CGST</span>
                    <span>₹ {formatINR(totals.totalCgst)}</span>
                  </div>
                  <div className="flex justify-between px-2.5 py-1 border-b border-[#ccc]">
                    <span>Add: SGST</span>
                    <span>₹ {formatINR(totals.totalSgst)}</span>
                  </div>
                </>
              )}
              {invoice.enableGst && totals.isInterState && (
                <div className="flex justify-between px-2.5 py-1 border-b border-[#ccc]">
                  <span>Add: IGST</span>
                  <span>₹ {formatINR(totals.totalIgst)}</span>
                </div>
              )}
              {totals.roundOff !== 0 && (
                <div className="flex justify-between px-2.5 py-1 border-b border-[#ccc]">
                  <span>Round Off</span>
                  <span>₹ {formatINR(totals.roundOff)}</span>
                </div>
              )}
              <div className="flex justify-between px-2.5 py-1.5 font-bold text-[12.5px] bg-[#f7f5ee]">
                <span>GRAND TOTAL</span>
                <span>₹ {formatINR(totals.grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
