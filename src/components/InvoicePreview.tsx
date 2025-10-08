"use client";

import React, { forwardRef } from 'react';
import { InvoiceData } from '../types/invoice';
import { ArrowLeft, Download } from 'lucide-react';

interface InvoicePreviewProps {
  data: InvoiceData;
  onEdit: () => void;
  onDownload: () => void;
}

const InvoicePreview = forwardRef<HTMLDivElement, InvoicePreviewProps>(({ data, onEdit, onDownload }, ref) => {
  // Get currency symbol based on selected currency
  const getCurrencySymbol = () => {
    const currencyMap: { [key: string]: string } = {
      'USD ($)': '$',
      'EUR (€)': '€',
      'GBP (£)': '£',
      'INR (₹)': '₹'
    };
    return currencyMap[data.currency || 'USD ($)'] || '$';
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-8xl mx-auto">
        <div className="flex items-center justify-between pb-6 border-gray-200">
          <button
            onClick={onEdit}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="font-medium">Invoice# {data.invoiceNumber}</span>
          </button>
        </div>
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-12'>
          <div className='lg:col-span-9'>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">

              {/* Invoice Content */}
              <div ref={ref} className="p-8 overflow-hidden" id="invoice-content">
                {/* Header Section */}
                <div className="flex justify-between items-start mb-12">
                  <div className="flex items-start gap-8 flex-1 min-w-0">
                    {data.logoUrl && (
                      <div className="flex-shrink-0">
                        <img
                          src={data.logoUrl}
                          alt="Company Logo"
                          className="max-h-16 max-w-32 object-contain"
                        />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-lg text-gray-600 break-words">N/A</p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0 ml-4">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2 break-words">INVOICE</h1>
                    <p className="text-xl text-gray-600 break-words rounded-[10px] p-2 bg-[#f2f2f2] inline-block mb-4">#{data.invoiceNumber}</p>
                    <p className="text-sm font-medium text-gray-500 mb-1">Total Amount</p>
                    <p className="text-2xl font-bold text-gray-900">{getCurrencySymbol()}{data.total.toFixed(2)}</p>
                  </div>
                </div>

                {/* Company and Client Info */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                  {/* From */}
                  <div className="min-w-0">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">From</h3>
                    <div className="space-y-1">
                      <p className="font-medium text-gray-900 break-words">{data.fromName || 'Your Company'}</p>
                      <div className="text-gray-600 text-sm whitespace-pre-line break-words">{data.fromAddress}</div>
                    </div>
                  </div>

                  {/* Invoice Details */}
                  <div className="min-w-0">
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">PO Number</p>
                        <p className="text-gray-900 break-words">{data.pos}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Invoice Date</p>
                        <p className="text-gray-900 break-words">{data.invoiceDate}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Due Date</p>
                        <p className="text-gray-900 break-words">{data.dueDate}</p>
                      </div>
                    </div>
                  </div>

                  {/* To */}
                  <div className="min-w-0">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Billing To</h3>
                    <div className="space-y-1">
                      <p className="font-medium text-gray-900 break-words">{data.toName || 'Bill to'}</p>
                      <div className="text-gray-600 text-sm whitespace-pre-line break-words">{data.toAddress}</div>
                    </div>
                    {data.shipTo && (
                      <div className="mt-4">
                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Ship To</h3>
                        <div className="text-gray-600 text-sm whitespace-pre-line break-words">{data.shipTo}</div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Items Table */}
                <div className="mb-8">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px]">
                      <thead>
                        <tr className="border-b border-gray-300 bg-[#f2f2f269]">
                          <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wide w-12">NO.</th>
                          <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">ITEM</th>
                          <th className="text-center py-3 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wide w-20">QUANTITY</th>
                          <th className="text-center py-3 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wide w-24">UNIT PRICE</th>
                          <th className="text-right py-3 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wide w-24">AMOUNT</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.items.map((item, index) => (
                          <tr key={item.id} className="border-b border-gray-100">
                            <td className="py-4 px-2 text-gray-900 text-sm align-top">{index + 1}</td>
                            <td className="py-4 px-2 text-gray-900 text-sm break-words max-w-0">
                              <div className="break-words">{item.description}</div>
                            </td>
                            <td className="py-4 px-2 text-center text-gray-900 text-sm align-top">{item.quantity}</td>
                            <td className="py-4 px-2 text-center text-gray-900 text-sm align-top">{getCurrencySymbol()}{item.unitPrice.toFixed(2)}</td>
                            <td className="py-4 px-2 text-right text-gray-900 text-sm align-top">{getCurrencySymbol()}{item.amount.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Totals Section */}
                <div className="flex justify-end mb-8">
                  <div className="w-80">
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between py-2">
                        <span className="text-gray-600">Subtotal</span>
                        <span className="text-gray-900">{getCurrencySymbol()}{data.subtotal.toFixed(2)}</span>
                      </div>

                      {data.discount > 0 && (
                        <div className="flex justify-between py-2">
                          <span className="text-gray-600">
                            Discount {data.discountType === 'percentage' ? `(${data.discount}%)` : ''}
                          </span>
                          <span className="text-gray-900">
                            -{getCurrencySymbol()}{data.discountType === 'percentage'
                              ? ((data.subtotal * data.discount) / 100).toFixed(2)
                              : data.discount.toFixed(2)
                            }
                          </span>
                        </div>
                      )}

                      {data.tax > 0 && (
                        <div className="flex justify-between py-2">
                          <span className="text-gray-600">
                            Tax {data.taxType === 'percentage' ? `(${data.tax}%)` : ''}
                          </span>
                          <span className="text-gray-900">
                            {getCurrencySymbol()}{data.taxType === 'percentage'
                              ? (((data.subtotal - (data.discountType === 'percentage' ? (data.subtotal * data.discount) / 100 : data.discount)) * data.tax) / 100).toFixed(2)
                              : data.tax.toFixed(2)
                            }
                          </span>
                        </div>
                      )}

                      {data.shipping > 0 && (
                        <div className="flex justify-between py-2">
                          <span className="text-gray-600">Shipping</span>
                          <span className="text-gray-900">{getCurrencySymbol()}{data.shipping.toFixed(2)}</span>
                        </div>
                      )}

                      <div className="flex justify-between py-3 border-t border-gray-300 font-semibold">
                        <span className="text-gray-900">Total</span>
                        <span className="text-gray-900">{getCurrencySymbol()}{data.total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Notes and Terms */}
                {(data.notes || data.terms) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-gray-200">
                    {data.notes && (
                      <div className="min-w-0">
                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Notes</h3>
                        <p className="text-gray-700 text-sm whitespace-pre-line break-words">{data.notes}</p>
                      </div>
                    )}
                    {data.terms && (
                      <div className="min-w-0">
                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Terms</h3>
                        <p className="text-gray-700 text-sm whitespace-pre-line break-words">{data.terms}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className='lg:col-span-3'>
            <button
              onClick={onDownload}
              className='btn btn-danger px-8 !mb-0'
            >
              <Download className="h-4 w-4" />
              Download Invoice
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

InvoicePreview.displayName = 'InvoicePreview';

export default InvoicePreview;