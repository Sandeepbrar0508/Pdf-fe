"use client";

import React, { useState, useEffect } from 'react';
import { InvoiceData, InvoiceItem } from '../types/invoice';
import { Upload, Plus, ChevronDown, X } from 'lucide-react';

interface InvoiceFormProps {
  onPreview: (data: InvoiceData) => void;
  initialData?: Partial<InvoiceData>;
}

export default function InvoiceForm({ onPreview, initialData }: InvoiceFormProps) {
  function createEmptyItem(): InvoiceItem {
    return {
      id: Date.now().toString(),
      description: '',
      quantity: 1,
      unitPrice: 0,
      amount: 0,
    };
  }

  const calculateItemAmount = (item: InvoiceItem): number => {
    return item.quantity * item.unitPrice;
  };

  const calculateTotals = (items: InvoiceItem[], discount: number, discountType: 'percentage' | 'fixed', tax: number, taxType: 'percentage' | 'fixed', shipping: number = 0) => {
    const subtotal = items.reduce((sum, item) => sum + calculateItemAmount(item), 0);

    let discountAmount = 0;
    if (discountType === 'percentage') {
      discountAmount = (subtotal * discount) / 100;
    } else {
      discountAmount = discount;
    }

    const afterDiscount = subtotal - discountAmount;

    let taxAmount = 0;
    if (taxType === 'percentage') {
      taxAmount = (afterDiscount * tax) / 100;
    } else {
      taxAmount = tax;
    }

    const total = afterDiscount + taxAmount + shipping;

    return {
      subtotal,
      total,
    };
  };


  // Initialize form data with proper totals calculation
  const initializeFormData = (): InvoiceData => {
    const baseData = {
      invoiceNumber: initialData?.invoiceNumber || '',
      pos: initialData?.pos || '',
      invoiceDate: initialData?.invoiceDate || '',
      dueDate: initialData?.dueDate || '',
      logoUrl: initialData?.logoUrl || '',
      fromName: initialData?.fromName || '',
      fromAddress: initialData?.fromAddress || '',
      toName: initialData?.toName || '',
      toAddress: initialData?.toAddress || '',
      shipTo: initialData?.shipTo || '',
      items: initialData?.items || [createEmptyItem()],
      notes: initialData?.notes || '',
      terms: initialData?.terms || '',
      subtotal: initialData?.subtotal || 0,
      discount: initialData?.discount || 0,
      discountType: initialData?.discountType || 'percentage',
      tax: initialData?.tax || 0,
      taxType: initialData?.taxType || 'percentage',
      shipping: initialData?.shipping || 0,
      total: initialData?.total || 0,
    };

    // Recalculate totals if we have items
    if (baseData.items.length > 0 && baseData.items[0].description) {
      const totals = calculateTotals(
        baseData.items,
        baseData.discount,
        baseData.discountType,
        baseData.tax,
        baseData.taxType,
        baseData.shipping
      );
      baseData.subtotal = totals.subtotal;
      baseData.total = totals.total;
    }

    return baseData;
  };

  const [formData, setFormData] = useState<InvoiceData>(initializeFormData());

  const [currency, setCurrency] = useState('USD ($)');
  const [showAddFieldDropdown, setShowAddFieldDropdown] = useState(false);
  const [availableFields, setAvailableFields] = useState({
    discount: initialData?.discount ? true : false,
    tax: initialData?.tax ? true : false,
    shipping: initialData?.shipping ? true : false
  });

  // Update form data when initialData changes (coming back from preview)
  useEffect(() => {
    if (initialData) {
      const newFormData = initializeFormData();
      setFormData(newFormData);
      setAvailableFields({
        discount: (initialData.discount && initialData.discount > 0) ? true : false,
        tax: (initialData.tax && initialData.tax > 0) ? true : false,
        shipping: (initialData.shipping && initialData.shipping > 0) ? true : false
      });
    }
  }, [initialData]);




  const updateFormData = (updates: Partial<InvoiceData>) => {
    const newData = { ...formData, ...updates };
    const totals = calculateTotals(
      newData.items,
      newData.discount,
      newData.discountType,
      newData.tax,
      newData.taxType,
      newData.shipping || 0
    );
    newData.subtotal = totals.subtotal;
    newData.total = totals.total;
    setFormData(newData);
  };

  const handleInputChange = (field: keyof InvoiceData, value: string | number) => {
    // Only limit invoice number to a reasonable length
    if (field === 'invoiceNumber' && typeof value === 'string' && value.length > 20) {
      return; // Limit invoice number to 20 characters
    }

    // Allow other fields to have unlimited length - the PDF will handle wrapping
    updateFormData({ [field]: value });
  };

  const handleItemChange = (itemId: string, field: keyof InvoiceItem, value: string | number) => {
    // Allow unlimited description length - we'll handle display in PDF

    const updatedItems = formData.items.map((item: InvoiceItem) => {
      if (item.id === itemId) {
        const updatedItem = { ...item, [field]: value };
        updatedItem.amount = calculateItemAmount(updatedItem);
        return updatedItem;
      }
      return item;
    });
    updateFormData({ items: updatedItems });
  };

  const addItem = () => {
    const newItems = [...formData.items, createEmptyItem()];
    updateFormData({ items: newItems });
  };

  const removeItem = (itemId: string) => {
    if (formData.items.length > 1) {
      const newItems = formData.items.filter((item: InvoiceItem) => item.id !== itemId);
      updateFormData({ items: newItems });
    }
  };

  const handlePreview = () => {
    onPreview({ ...formData, currency });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }

      // Check file type
      if (!file.type.match(/image\/(jpeg|jpg|png|svg\+xml)/)) {
        alert('Please upload a valid image file (JPG, PNG, SVG)');
        return;
      }

      // Read file and create URL
      const reader = new FileReader();
      reader.onload = (e) => {
        const logoUrl = e.target?.result as string;
        updateFormData({ logoUrl });
      };
      reader.readAsDataURL(file);
    }
  };

  const addField = (fieldType: 'discount' | 'tax' | 'shipping') => {
    setAvailableFields(prev => ({ ...prev, [fieldType]: true }));
    setShowAddFieldDropdown(false);
  };

  const removeField = (fieldType: 'discount' | 'tax' | 'shipping') => {
    setAvailableFields(prev => ({ ...prev, [fieldType]: false }));
    if (fieldType === 'discount') {
      updateFormData({ discount: 0 });
    } else if (fieldType === 'tax') {
      updateFormData({ tax: 0 });
    } else if (fieldType === 'shipping') {
      updateFormData({ shipping: 0 });
    }
  };

  // Get currency symbol based on selected currency
  const getCurrencySymbol = () => {
    const currencyMap: { [key: string]: string } = {
      'USD ($)': '$',
      'EUR (€)': '€',
      'GBP (£)': '£',
      'INR (₹)': '₹'
    };
    return currencyMap[currency] || '$';
  };

  return (
    <div className="min-h-screen ">
      <div className="max-w-8xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-6 border-gray-200">
          <h1 className="text-2xl font-semibold text-gray-900">New Invoice</h1>
          <div className="flex items-center gap-4">
            <div className="relative">
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 focus:ring-2 focus:ring-blue-500 w-[200px] focus:border-blue-500 text-gray-700"
              >
                <option>USD ($)</option>
                <option>EUR (€)</option>
                <option>GBP (£)</option>
                <option>INR (₹)</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>
            <button
              onClick={handlePreview}
              className='btn btn-danger px-8 !mb-0'
            >
              Preview
            </button>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">

          <div className="p-6 space-y-8">
            {/* Company Details and Logo Upload */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column - From, Bill To, Ship To, Logo Upload */}
              <div className="space-y-6 lg:col-span-8">
                {/* Logo Upload */}
                <div className="w-[55%] border-1 border border-gray-300 rounded-lg p-2 text-center hover:border-gray-400 transition-colors bg-gray-50">
                  <div className='bg-white p-2 rounded-lg'>
                  <input
                    type="file"
                    id="logoUpload"
                    accept=".jpg,.jpeg,.png,.svg"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  {formData.logoUrl ? (
                    <div className="relative">
                      <img
                        src={formData.logoUrl}
                        alt="Logo"
                        className="max-h-24 mx-auto rounded"
                      />
                      <label htmlFor="logoUpload" className="cursor-pointer block mt-2">
                        <p className="text-xs text-(--primary) hover:text-(--primary)">Change Logo</p>
                      </label>
                    </div>
                  ) : (
                    <label htmlFor="logoUpload" className="cursor-pointer flex items-center gap-6">
                      <Upload className="h-5 w-5 text-(--primary) mb-1" />
                      <div>
                      <p className="text-sm font-medium text-gray-700 text-left">Upload Logo File</p>
                      <p className="text-xs text-gray-500 mt-1 text-left">JPG, PNG, less than 5MB. Recommended size 300x200.</p>
                      </div>
                    </label>
                  )}
                  </div>
                </div>

                <div>
                  <textarea
                    value={formData.fromName}
                    onChange={(e) => {
                      handleInputChange('fromName', e.target.value);
                      // Auto-expand textarea
                      e.target.style.height = 'auto';
                      e.target.style.height = e.target.scrollHeight + 'px';
                    }}
                    placeholder="Who is this from?"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm resize-none bg-white h-[46px] max-h-[120px] overflow-y-auto break-words"
                    rows={1}
                    style={{ wordWrap: 'break-word', whiteSpace: 'pre-wrap' }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <textarea
                      value={formData.toName}
                      onChange={(e) => {
                        handleInputChange('toName', e.target.value);
                        // Auto-expand textarea
                        e.target.style.height = 'auto';
                        e.target.style.height = e.target.scrollHeight + 'px';
                      }}
                      placeholder="Bill To"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm resize-none bg-white h-[46px] max-h-[120px] overflow-y-auto break-words"
                      rows={1}
                      style={{ wordWrap: 'break-word', whiteSpace: 'pre-wrap' }}
                    />
                  </div>
                  <div>
                    <textarea
                      value={formData.shipTo}
                      onChange={(e) => {
                        handleInputChange('shipTo', e.target.value);
                        // Auto-expand textarea
                        e.target.style.height = 'auto';
                        e.target.style.height = e.target.scrollHeight + 'px';
                      }}
                      placeholder="Ship To (Optional)"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm resize-none bg-white h-[46px] max-h-[120px] overflow-y-auto break-words"
                      rows={1}
                      style={{ wordWrap: 'break-word', whiteSpace: 'pre-wrap' }}
                    />
                  </div>
                </div>
              </div>

              {/* Right Column - Invoice Details */}
              <div className="space-y-4 lg:col-span-4">
                {/* Invoice Number and PO Number fields */}
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <label className="text-sm font-medium text-gray-600 w-30">Invoice#</label>
                    <div className="flex-1">
                      <input
                        type="text"
                        value={formData.invoiceNumber}
                        onChange={(e) => handleInputChange('invoiceNumber', e.target.value)}
                        placeholder="Invoice#"
                        maxLength={20}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      />
                      {/* <div className="text-xs text-gray-500 mt-1">
                        {formData.invoiceNumber.length}/20 characters
                      </div> */}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="text-sm font-medium text-gray-600 w-30">PO#</label>
                    <input
                      type="text"
                      value={formData.pos}
                      onChange={(e) => handleInputChange('pos', e.target.value)}
                      placeholder="PO#"
                      className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    />
                  </div>
                </div>

                {/* Date fields */}
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <label className="text-sm font-medium text-gray-600 w-30">Invoice Date</label>
                    <input
                      type="date"
                      value={formData.invoiceDate}
                      onChange={(e) => handleInputChange('invoiceDate', e.target.value)}
                      className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    />
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="text-sm font-medium text-gray-600 w-30">Due Date</label>
                    <input
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) => handleInputChange('dueDate', e.target.value)}
                      className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Items Section */}
            <div>
              <div className="bg-(--primary) text-white rounded-t-lg">
                <div className="grid grid-cols-12 gap-4 p-3 text-sm font-medium">
                  <div className="col-span-5">Item Details</div>
                  <div className="col-span-2 text-center">Quantity</div>
                  <div className="col-span-2 text-center">Unit Price</div>
                  <div className="col-span-2 text-center">Amount</div>
                  <div className="col-span-1"></div>
                </div>
              </div>

              <div className="border border-gray-200 border-t-0 bg-(--primaryCard) rounded-b-lg">
                {formData.items.map((item: InvoiceItem) => (
                  <div key={item.id} className="grid grid-cols-12 gap-4 p-4 border-b border-gray-100 last:border-b-0">
                    <div className="col-span-5">
                      <textarea
                        value={item.description}
                        onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                        placeholder="Description of item/service"
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm resize-none"
                        rows={1}
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(item.id, 'quantity', parseInt(e.target.value) || 1)}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center text-sm"
                        min="1"
                      />
                    </div>
                    <div className="col-span-2">
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">{getCurrencySymbol()}</span>
                        <input
                          type="number"
                          value={item.unitPrice}
                          onChange={(e) => handleItemChange(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                          className="w-full p-3 pl-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center text-sm"
                          step="0.01"
                          min="0"
                        />
                      </div>
                    </div>
                    <div className="col-span-2 flex items-center justify-center">
                      <span className="text-sm font-medium">{getCurrencySymbol()}{item.amount.toFixed(2)}</span>
                    </div>
                    <div className="col-span-1 flex items-center justify-center">
                      {formData.items.length > 1 && (
                        <button
                          onClick={() => removeItem(item.id)}
                          className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                <div className="p-4 border-t bg-white border-gray-200">
                  <button
                    onClick={addItem}
                    className="flex items-center gap-2 text-(--primary) hover:text-(--primary) transition-colors text-sm"
                  >
                    <Plus className="h-4 w-4" />
                    Add an item or service
                  </button>
                </div>
              </div>
            </div>

            {/* Totals Section */}
            <div className="flex justify-end">
              <div className="w-80 space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-700">Subtotal</span>
                  <span className="font-medium">{getCurrencySymbol()}{formData.subtotal.toFixed(2)}</span>
                </div>

                {/* Dynamic Fields */}
                {availableFields.discount && (
                  <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-700">Discount</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={formData.discount}
                        onChange={(e) => handleInputChange('discount', parseFloat(e.target.value) || 0)}
                        className="w-16 text-right text-sm border border-gray-300 rounded px-2 py-1"
                        step="0.01"
                        min="0"
                      />
                      <select
                        value={formData.discountType}
                        onChange={(e) => handleInputChange('discountType', e.target.value)}
                        className="text-gray-500 bg-white border border-gray-300 rounded text-sm px-2 py-1"
                      >
                        <option value="percentage">%</option>
                        <option value="fixed">{getCurrencySymbol()}</option>
                      </select>
                      <button
                        onClick={() => removeField('discount')}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                )}

                {availableFields.tax && (
                  <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-700">Tax</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={formData.tax}
                        onChange={(e) => handleInputChange('tax', parseFloat(e.target.value) || 0)}
                        className="w-16 text-right text-sm border border-gray-300 rounded px-2 py-1"
                        step="0.01"
                        min="0"
                      />
                      <select
                        value={formData.taxType}
                        onChange={(e) => handleInputChange('taxType', e.target.value)}
                        className="text-gray-500 bg-white border border-gray-300 rounded text-sm px-2 py-1"
                      >
                        <option value="percentage">%</option>
                        <option value="fixed">{getCurrencySymbol()}</option>
                      </select>
                      <button
                        onClick={() => removeField('tax')}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                )}

                {availableFields.shipping && (
                  <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-700">Shipping</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={formData.shipping || 0}
                        onChange={(e) => handleInputChange('shipping', parseFloat(e.target.value) || 0)}
                        className="w-16 text-right text-sm border border-gray-300 rounded px-2 py-1"
                        step="0.01"
                        min="0"
                      />
                      <span className="text-gray-500 text-sm">{getCurrencySymbol()}</span>
                      <button
                        onClick={() => removeField('shipping')}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Add Field Dropdown - Only show if there are available fields */}
                {(!availableFields.discount || !availableFields.tax || !availableFields.shipping) && (
                  <div className="pt-2 relative">
                    <button
                      onClick={() => setShowAddFieldDropdown(!showAddFieldDropdown)}
                      className="text-(--primary) text-sm hover:text-(--primary) flex items-center gap-1"
                    >
                      + Add field
                      <ChevronDown className="h-3 w-3" />
                    </button>

                    {showAddFieldDropdown && (
                      <div className="absolute top-8 left-0 bg-white border border-gray-300 rounded-lg shadow-lg z-10 min-w-[120px]">
                        {!availableFields.discount && (
                          <button
                            onClick={() => addField('discount')}
                            className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 first:rounded-t-lg"
                          >
                            Discount
                          </button>
                        )}
                        {!availableFields.tax && (
                          <button
                            onClick={() => addField('tax')}
                            className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                          >
                            Tax
                          </button>
                        )}
                        {!availableFields.shipping && (
                          <button
                            onClick={() => addField('shipping')}
                            className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 last:rounded-b-lg"
                          >
                            Shipping
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="border-t border-gray-300 pt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-gray-900">Total</span>
                    <span className="text-lg font-semibold text-gray-900">{getCurrencySymbol()}{formData.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Notes and Terms */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-[70%]">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => {
                    handleInputChange('notes', e.target.value);
                    // Auto-expand textarea
                    e.target.style.height = 'auto';
                    e.target.style.height = e.target.scrollHeight + 'px';
                  }}
                  placeholder="Any relevant information not already covered"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm resize-none min-h-[96px] max-h-[200px] overflow-y-auto break-words"
                  rows={4}
                  style={{ wordWrap: 'break-word', whiteSpace: 'pre-wrap' }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Terms</label>
                <textarea
                  value={formData.terms}
                  onChange={(e) => {
                    handleInputChange('terms', e.target.value);
                    // Auto-expand textarea
                    e.target.style.height = 'auto';
                    e.target.style.height = e.target.scrollHeight + 'px';
                  }}
                  placeholder="Terms & Conditions - late fee, payment methods"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm resize-none min-h-[96px] max-h-[200px] overflow-y-auto break-words"
                  rows={4}
                  style={{ wordWrap: 'break-word', whiteSpace: 'pre-wrap' }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}