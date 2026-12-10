import React from 'react';
import type {
  CustomerDetails,
  InvoiceData,
  InvoiceTotals,
  ShopProfile,
} from '../../types/invoice';
import { formatDateDDMMYYYY, formatINR } from '../../utils/gst';

export interface InvoiceTemplateProps {
  shop: ShopProfile;
  customer: CustomerDetails;
  invoice: InvoiceData;
  totals: InvoiceTotals;
}

export const ClassicBoxedTemplate: React.FC<InvoiceTemplateProps> = ({
  shop,
  customer,
  invoice,
  totals,
}) => {
  const docTitle = invoice.enableGst ? 'Tax Invoice' : 'Invoice';

  return (
    <div className="invoice-sheet font-sans text-[#1a1a1a] bg-white p-[12mm] text-[11px] leading-[1.4]">
      <div className="text-center text-[17px] font-bold tracking-wide mb-2.5">
        {docTitle}
      </div>

      <div className="border border-[#4a4a4a]">
        {/* Seller Header */}
        <div className="p-3 border-b border-[#4a4a4a]">
          <div className="text-[16px] font-bold uppercase tracking-wide text-[#111]">
            {shop.shopName || 'YOUR SHOP NAME'}
          </div>
          {shop.ownerName && (
            <div className="text-[11px] font-medium text-[#333] uppercase">
              {shop.ownerName}
            </div>
          )}
          {shop.address && (
            <div className="text-[11px] text-[#333] whitespace-pre-line">
              {shop.address}
            </div>
          )}
          <div className="flex flex-wrap gap-x-6 mt-1 text-[11px]">
            {shop.phone && (
              <span>
                <strong className="font-semibold">Phone:</strong> {shop.phone}
              </span>
            )}
            {shop.gstin && (
              <span>
                <strong className="font-semibold">GSTIN:</strong> {shop.gstin}
              </span>
            )}
          </div>
        </div>

        {/* Bill To & Invoice Details */}
        <div className="grid grid-cols-2 border-b border-[#4a4a4a]">
          <div className="border-r border-[#4a4a4a]">
            <div className="px-2.5 py-1 font-bold border-b border-[#4a4a4a] bg-[#f7f7f7]">
              Bill To:
            </div>
            <div className="p-2.5 space-y-0.5">
              <div className="font-bold uppercase text-[12px]">
                {customer.name || 'Cash Customer'}
              </div>
              {customer.address && (
                <div className="text-[#333] whitespace-pre-line">
                  {customer.address}
                </div>
              )}
              {customer.phone && <div>Contact No: {customer.phone}</div>}
              {customer.gstin && (
                <div>
                  <span className="font-semibold">GSTIN:</span> {customer.gstin}
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="px-2.5 py-1 font-bold border-b border-[#4a4a4a] bg-[#f7f7f7]">
              Invoice Details:
            </div>
            <div className="p-2.5 space-y-0.5">
              <div>
                <span className="font-semibold">No:</span> {invoice.invoiceNo}
              </div>
              <div>
                <span className="font-semibold">Date:</span>{' '}
                {formatDateDDMMYYYY(invoice.invoiceDate)}
              </div>
              {invoice.paymentMode && (
                <div>
                  <span className="font-semibold">Payment:</span>{' '}
                  {invoice.paymentMode}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Items Table */}
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-[#4a4a4a] bg-[#f7f7f7] text-[10.5px]">
              <th className="py-1.5 px-2 text-left border-r border-[#4a4a4a] w-[32px]">
                #
              </th>
              <th className="py-1.5 px-2 text-left border-r border-[#4a4a4a]">
                Item Name
              </th>
              <th className="py-1.5 px-2 text-right border-r border-[#4a4a4a] w-[68px]">
                Quantity
              </th>
              <th className="py-1.5 px-2 text-right border-r border-[#4a4a4a] w-[92px]">
                Price/ Unit (₹)
              </th>
              {invoice.enableGst && (
                <th className="py-1.5 px-2 text-right border-r border-[#4a4a4a] w-[54px]">
                  GST %
                </th>
              )}
              <th className="py-1.5 px-2 text-right w-[96px]">Amount (₹)</th>
            </tr>
          </thead>
          <tbody>
            {totals.items.map((item, idx) => (
              <tr key={item.id} className="border-b border-[#b0b0b0] align-top">
                <td className="py-1.5 px-2 border-r border-[#4a4a4a]">
                  {idx + 1}
                </td>
                <td className="py-1.5 px-2 border-r border-[#4a4a4a] font-medium uppercase">
                  {item.name || 'Item'}
                </td>
                <td className="py-1.5 px-2 border-r border-[#4a4a4a] text-right">
                  {item.quantity} {item.unit}
                </td>
                <td className="py-1.5 px-2 border-r border-[#4a4a4a] text-right">
                  ₹ {formatINR(item.rate)}
                </td>
                {invoice.enableGst && (
                  <td className="py-1.5 px-2 border-r border-[#4a4a4a] text-right">
                    {item.gstRate}%
                  </td>
                )}
                <td className="py-1.5 px-2 text-right font-medium">
                  ₹ {formatINR(item.lineTotal)}
                </td>
              </tr>
            ))}

            <tr className="border-b border-[#4a4a4a] font-bold bg-[#fafafa]">
              <td className="py-1.5 px-2 border-r border-[#4a4a4a]" />
              <td className="py-1.5 px-2 border-r border-[#4a4a4a]">Total</td>
              <td className="py-1.5 px-2 border-r border-[#4a4a4a] text-right">
                {totals.totalQuantity}
              </td>
              <td className="py-1.5 px-2 border-r border-[#4a4a4a]" />
              {invoice.enableGst && (
                <td className="py-1.5 px-2 border-r border-[#4a4a4a]" />
              )}
              <td className="py-1.5 px-2 text-right">
                ₹ {formatINR(totals.rawTotal)}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Summary & Words */}
        <div className="grid grid-cols-12">
          <div className="col-span-7 border-r border-[#4a4a4a] p-2.5" />

          <div className="col-span-5 text-[11px]">
            <div className="flex justify-between px-2.5 py-1 border-b border-[#d0d0d0]">
              <span>Sub Total</span>
              <span>₹ {formatINR(totals.subTotalTaxable)}</span>
            </div>

            {invoice.enableGst && !totals.isInterState && (
              <>
                <div className="flex justify-between px-2.5 py-1 border-b border-[#d0d0d0]">
                  <span>CGST</span>
                  <span>₹ {formatINR(totals.totalCgst)}</span>
                </div>
                <div className="flex justify-between px-2.5 py-1 border-b border-[#d0d0d0]">
                  <span>SGST</span>
                  <span>₹ {formatINR(totals.totalSgst)}</span>
                </div>
              </>
            )}

            {invoice.enableGst && totals.isInterState && (
              <div className="flex justify-between px-2.5 py-1 border-b border-[#d0d0d0]">
                <span>IGST</span>
                <span>₹ {formatINR(totals.totalIgst)}</span>
              </div>
            )}

            {totals.roundOff !== 0 && (
              <div className="flex justify-between px-2.5 py-1 border-b border-[#d0d0d0]">
                <span>Round Off</span>
                <span>
                  {totals.roundOff > 0 ? '+' : ''}₹ {formatINR(totals.roundOff)}
                </span>
              </div>
            )}

            <div className="flex justify-between px-2.5 py-1.5 border-b border-[#4a4a4a] font-bold text-[12px] bg-[#f7f7f7]">
              <span>Total</span>
              <span>₹ {formatINR(totals.grandTotal)}</span>
            </div>

            <div className="px-2.5 py-1.5">
              <div className="font-bold text-[10.5px]">
                Invoice Amount In Words :
              </div>
              <div className="text-[10.5px] mt-0.5">{totals.amountInWords}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Terms */}
      <div className="mt-3 border border-[#4a4a4a]">
        <div className="px-2.5 py-1 font-bold border-b border-[#4a4a4a] bg-[#f7f7f7]">
          Terms And Conditions:
        </div>
        <div className="p-2.5 text-[10.5px] whitespace-pre-line">
          {shop.terms || 'Thank you for doing business with us.'}
        </div>
      </div>
    </div>
  );
};
