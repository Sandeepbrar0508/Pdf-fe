"use client";

import React, { useState } from 'react';
import InvoiceForm from './InvoiceForm';
import InvoicePreview from './InvoicePreview';
import { InvoiceData } from '../types/invoice';
import { jsPDF } from 'jspdf';

export default function InvoiceCreator() {
  const [currentView, setCurrentView] = useState<'form' | 'preview'>('form');
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null);
  const previewRef = React.useRef<HTMLDivElement | null>(null);

  const handlePreview = (data: InvoiceData) => {
    setInvoiceData(data);
    setCurrentView('preview');
  };

  const handleEdit = () => {
    setCurrentView('form');
  };

  // Standard PDF generation
  const handleStandardDownload = () => {
    if (!invoiceData) return;
    
    // Currency symbol mapping
    const getCurrencySymbol = (currency: string) => {
      const currencyMap: { [key: string]: string } = {
        'USD ($)': '$',
        'EUR (€)': '€',
        'GBP (£)': '£',
        'INR (₹)': '₹'
      };
      return currencyMap[currency] || '$';
    };
    
    const currencySymbol = getCurrencySymbol(invoiceData.currency || 'USD ($)');

    // ------------------------------------------------------------------
    // Dynamic page height calculation so long item lists aren't cut off
    // ------------------------------------------------------------------
    // Constants used in later layout (mirrors values inside drawing logic)
    const rowHeight = 15;              // table row height (increased to accommodate multi-line descriptions)
    const firstRowBaselineY = 130;     // baseline y for first table row text
    const totalsBlockStatic = 56;      // gap (20) + line increments (28) + bottom pad (8)
    const bottomMargin = 20;           // extra space at bottom
    const notesGap = 25;               // gap before terms/notes block when present

    // We need to know how tall (in mm) the Terms and Notes sections will be if present.
    // Use a temporary jsPDF instance purely for text wrapping calculations.
    const temp = new jsPDF('p', 'mm', 'a4');
    const wrapWidth = 140; // Reduced width to match actual usage
    
    // Allow full text in notes and terms - no arbitrary character limits
    const termsLines = invoiceData.terms ? temp.splitTextToSize(invoiceData.terms, wrapWidth) : [];
    const notesLines = invoiceData.notes ? temp.splitTextToSize(invoiceData.notes, wrapWidth) : [];
    
    // Calculate height based on actual number of lines (without arbitrary limits)
    const lineHeight = 5; // Height per line of text
    const termsHeight = termsLines.length ? (7 /* heading gap */ + termsLines.length * lineHeight + 5 /* extra after block */) : 0;
    const notesHeight = notesLines.length ? (7 /* heading gap */ + notesLines.length * lineHeight) : 0;
    const notesBlockHeight = (termsLines.length || notesLines.length) ? (notesGap + termsHeight + notesHeight) : 0;

    // Base content above the first table row (header, details etc.) occupies up to firstRowBaselineY.
    // Required height formula:
    // header/details + table rows + totals block + optional notes + bottom margin.
    
    // Calculate extra height needed for address sections (From, Bill To, Ship To)
    // Bill To text calculations
    const billToText = invoiceData.toName || '';
    const billToLines = temp.splitTextToSize(billToText, 45);
    const billToExtraHeight = Math.max(0, (billToLines.length - 1) * 5);
    
    // Ship To text calculations
    const shipToText = invoiceData.shipTo || '';
    const shipToLines = temp.splitTextToSize(shipToText, 140);
    const shipToExtraHeight = Math.max(0, (shipToLines.length - 1) * 5);
    
    // From text calculations
    const fromNameText = invoiceData.fromName || '';
    const fromNameLines = temp.splitTextToSize(fromNameText, 60);
    const fromNameExtraHeight = Math.max(0, (fromNameLines.length - 1) * 5);

    // Add extra padding to ensure content doesn't get cut off
    const safetyMargin = 25;
    
    // Account for dynamic expansion of text sections
    const addressExtraSpace = billToExtraHeight + shipToExtraHeight + fromNameExtraHeight + safetyMargin;
    const baseAndTotals = firstRowBaselineY + totalsBlockStatic + bottomMargin + addressExtraSpace;
    const requiredHeight = baseAndTotals + (invoiceData.items.length * rowHeight) + notesBlockHeight;

    // Ensure we meet at least A4 height (297mm). If more is needed, extend page height.
    const finalPageHeight = Math.max(297, requiredHeight);

    // Create PDF using jsPDF with dynamic height if necessary
    const pdf = new jsPDF('p', 'mm', [210, finalPageHeight]);
    const pageWidth = pdf.internal.pageSize.getWidth();
    
    // Set font
    pdf.setFont('helvetica');
    
    // Header Section - Logo (or textual fallback) on left, Invoice info on right
    const hasLogo = !!invoiceData.logoUrl;
    if (hasLogo) {
      try {
        pdf.setFillColor(245, 245, 245);
        pdf.rect(20, 15, 40, 40, 'F');
        pdf.addImage(invoiceData.logoUrl as string, 'JPEG', 25, 20, 30, 30);
      } catch (error) {
        console.log('Logo could not be added to PDF:', error);
      }
      // FROM section positioned next to logo when logo exists
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.text('From', 70, 25);
    } else {
      // Textual fallback: show company name prominently instead of an empty box
      const companyName = invoiceData.fromName || 'Company Name';
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(14);
      // Wrap long company names to prevent overflow
      const companyNameLines = pdf.splitTextToSize(companyName, 120);
      let companyNameY = 30;
      companyNameLines.forEach((line: string) => {
        pdf.text(line, 20, companyNameY);
        companyNameY += 6;
      });
    }
    
    // INVOICE title and details (top-right)
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text('INVOICE', pageWidth - 20, 25, { align: 'right' });
    
    pdf.setFontSize(13);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`#${invoiceData.invoiceNumber}`, pageWidth - 20, 35, { align: 'right' });
    
    // Total amount (below invoice number on right)
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(100, 100, 100);
    pdf.text('Total Amount', pageWidth - 20, 48, { align: 'right' });
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(0, 0, 0);
    pdf.text(`${currencySymbol}${invoiceData.total.toFixed(2)}`, pageWidth - 20, 56, { align: 'right' });
    
        // FROM company details (below "From" label)
    if (invoiceData.fromName && hasLogo) {
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(10);
      pdf.setTextColor(0, 0, 0);
      // Wrap text to prevent overflow
      const fromNameLines = pdf.splitTextToSize(invoiceData.fromName, 60);
      let fromNameY = 35;
      fromNameLines.forEach((line: string) => {
        pdf.text(line, 70, fromNameY);
        fromNameY += 4;
      });
    }

    if (invoiceData.fromAddress) {
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(80, 80, 80);
      // Starting X depends on whether we have a logo
      const addrX = hasLogo ? 70 : 20;
      let fromYPos = hasLogo ? 42 : 36; // slightly tighter under big name when no logo
      const fromAddressLines = invoiceData.fromAddress.split('\n');
      fromAddressLines.forEach(line => {
        if (line.trim()) {
          // Wrap each address line to prevent overflow
          const wrappedLines = pdf.splitTextToSize(line.trim(), hasLogo ? 60 : 80);
          wrappedLines.forEach((wrappedLine: string) => {
            pdf.text(wrappedLine, addrX, fromYPos);
            fromYPos += 3.5;
          });
        }
      });
    }
    
    // Four Column Layout for Invoice Details - with light gray background
  let yPos = 75;
  // Variables to later draw an outer border encapsulating from PO block down to Totals
  const sectionOuterX = 20; // align with table left
  const sectionOuterTop = yPos - 14; // a bit above the PO background box
  const sectionOuterWidth = pageWidth - 40; // symmetric margins
  let sectionOuterBottom = 0; // will be set after totals
    
    // Add light gray background rectangle
    pdf.setFillColor(248, 248, 248);
    pdf.rect(20, yPos - 8, pageWidth - 40, 30, 'F');
    
    // Column positions
    const col1X = 28;    // PO Number
    const col2X = 70;    // Invoice Date  
    const col3X = 112;   // Due Date
    const col4X = 154;   // Billing To
    
    // Row 1 - Headers
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(100, 100, 100);
    pdf.text('PO Number', col1X, yPos);
    pdf.text('Invoice Date', col2X, yPos);
    pdf.text('Due Date', col3X, yPos);
    pdf.text('Billing To', col4X, yPos);
    
    // Row 2 - Values (with wrapping for Billing To)
    yPos += 7;
    pdf.setTextColor(0, 0, 0);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    // Left three columns (single line)
    pdf.text(invoiceData.pos || '', col1X, yPos);
    pdf.text(invoiceData.invoiceDate || '', col2X, yPos);
    pdf.text(invoiceData.dueDate || '', col3X, yPos);
    // Billing To may overflow; wrap within available width (up to border - right margin)
    const billingRaw = invoiceData.toName || 'Bill to';
    const billingMaxWidth = 45; // Allow more space for better wrapping
    const billingLines = pdf.splitTextToSize(billingRaw, billingMaxWidth);
    
    // Draw all billing lines (up to a reasonable limit)
    const maxBillingLines = Math.min(billingLines.length, 4); // Allow up to 4 lines
    for (let idx = 0; idx < maxBillingLines; idx++) {
      pdf.text(billingLines[idx], col4X, yPos + idx * 4);
    }
    
    // Calculate extra height based on actual lines drawn
    const billingExtraHeight = (maxBillingLines - 1) * 4; // Account for lines that push content down
    
  // Ship To section below the gray box (account for extra billing lines height)
  yPos += 18 + billingExtraHeight;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.setTextColor(100, 100, 100);
    
    const shipToLabel = 'Ship To';
    pdf.text(shipToLabel, col1X, yPos);
    
    // Draw value below the label
    yPos += 6;
    pdf.setTextColor(0, 0, 0);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    
    // Allow Ship To to wrap naturally like in preview
    if (invoiceData.shipTo) {
      // Split text into lines with proper width
      const shipToLines = pdf.splitTextToSize(invoiceData.shipTo, 140); // Wide width for natural wrapping
      
      // Draw all lines, pushing down content as needed
      let shipToYOffset = 0;
      const maxShipToLines = Math.min(shipToLines.length, 5); // Reasonable limit of 5 lines
      
      for (let i = 0; i < maxShipToLines; i++) {
        pdf.text(shipToLines[i], col1X, yPos + i * 4);
        shipToYOffset = i * 4; // Track how much to push down the table
      }
      
      // Adjust the starting position of the table based on Ship To content
      if (shipToYOffset > 0) {
        // Move the table position down to accommodate the Ship To content
        const extraSpace = shipToYOffset;
        yPos += extraSpace; // We'll add this to the final yPos after Ship To
      }
    } else {
      pdf.text('Ship to', col1X, yPos);
    }
    
    // Items Table with gray borders and styling
    // Allow table to move down if Ship To content is large
    // Use max of standard position and current yPos + buffer
    yPos = Math.max(125, yPos + 10); // Add buffer to ensure proper spacing
    
    // Table dimensions and styling
    const tableStartX = 20;
    const tableWidth = pageWidth - 40;
  // rowHeight already defined above for dynamic height calculation
    const headerHeight = 12;
    
    // Column widths must sum exactly to tableWidth to prevent overflow.
    // Recalculate to fit inside (pageWidth - 40) which is 170mm for A4.
    // Layout proportions inspired by screenshot: NO (small), ITEM (wide), QTY, UNIT PRICE, AMOUNT (right aligned)
    const col1Width = 15;  // NO.
    const col2Width = 80;  // ITEM
    const col3Width = 20;  // QUANTITY
    const col4Width = 30;  // UNIT PRICE
    const col5Width = 25;  // AMOUNT
    const widthTotal = col1Width + col2Width + col3Width + col4Width + col5Width; // should be 170
    if (Math.abs(widthTotal - tableWidth) > 0.1) {
      console.warn('Column widths do not sum to table width. Adjust them.');
    }

    // X positions (cell left boundaries)
    const table_col1X = tableStartX;                    // 20
    const table_col2X = table_col1X + col1Width;        // 35
    const table_col3X = table_col2X + col2Width;        // 115
    const table_col4X = table_col3X + col3Width;        // 135
    const table_col5X = table_col4X + col4Width;        // 165 (last cell starts)
    
    // Draw table header background (light gray)
    pdf.setFillColor(245, 245, 245);
    pdf.rect(tableStartX, yPos - 10, tableWidth, headerHeight, 'F');
    
  // Draw header borders (lighter)
  pdf.setDrawColor(235, 235, 235);
  pdf.setLineWidth(0.25);
    
    // Header cell borders
    pdf.rect(tableStartX, yPos - 10, tableWidth, headerHeight);
  pdf.line(table_col2X, yPos - 10, table_col2X, yPos + 2);
  pdf.line(table_col3X, yPos - 10, table_col3X, yPos + 2);
  pdf.line(table_col4X, yPos - 10, table_col4X, yPos + 2);
  pdf.line(table_col5X, yPos - 10, table_col5X, yPos + 2);
    
    // Table headers
    pdf.setTextColor(100, 100, 100);
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'bold');
    
  // Header text with extra horizontal padding
  pdf.text('NO.', table_col1X + 4, yPos - 3);
  pdf.text('ITEM', table_col2X + 4, yPos - 3);
  pdf.text('QUANTITY', table_col3X + col3Width / 2, yPos - 3, { align: 'center' });
  pdf.text('UNIT PRICE', table_col4X + col4Width / 2, yPos - 3, { align: 'center' });
  pdf.text('AMOUNT', table_col5X + col5Width / 2, yPos - 3, { align: 'center' });
    
    yPos += 5;
    
    // Table rows with borders
    pdf.setTextColor(0, 0, 0);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    
    invoiceData.items.forEach((item, index) => {
      // Draw row background (white) with extra height for multi-line descriptions
      const actualRowHeight = Math.max(rowHeight, item.description && item.description.length > 40 ? rowHeight + 3 : rowHeight);
      
      pdf.setFillColor(255, 255, 255);
      pdf.rect(tableStartX, yPos - 7, tableWidth, actualRowHeight, 'F');
      
      // Draw row borders (lighter)
      pdf.setDrawColor(235, 235, 235);
      pdf.setLineWidth(0.25);
      pdf.rect(tableStartX, yPos - 7, tableWidth, actualRowHeight);
  pdf.line(table_col2X, yPos - 7, table_col2X, yPos + 5);
  pdf.line(table_col3X, yPos - 7, table_col3X, yPos + 5);
  pdf.line(table_col4X, yPos - 7, table_col4X, yPos + 5);
  pdf.line(table_col5X, yPos - 7, table_col5X, yPos + 5);

  // Add data within cells with proper alignment
  pdf.text((index + 1).toString(), table_col1X + 7, yPos, { align: 'center' });
  const itemDesc = item.description || '';
  // Wrap description text naturally like in the preview
  const descMaxWidth = col2Width - 8; // subtract padding
  if (itemDesc.length > 0) {
    // Use a multi-row approach to show more text
    const descLines = pdf.splitTextToSize(itemDesc, descMaxWidth);
    
    if (descLines.length > 0) {
      // Display first line
      pdf.text(descLines[0], table_col2X + 4, yPos - 2);
      
      // Show additional lines if present
      if (descLines.length > 1) {
        pdf.setFontSize(8);
        // Show up to 3 lines max to avoid breaking layout
        const linesToShow = Math.min(descLines.length - 1, 2);
        for (let i = 0; i < linesToShow; i++) {
          pdf.text(descLines[i+1], table_col2X + 4, yPos + (i * 2.5) + 1);
        }
        pdf.setFontSize(9); // Reset font size
      }
    }
  }
  
  pdf.text(item.quantity.toString(), table_col3X + col3Width / 2, yPos, { align: 'center' });
  pdf.text(`${currencySymbol}${item.unitPrice.toFixed(2)}`, table_col4X + col4Width / 2, yPos, { align: 'center' });
  pdf.text(`${currencySymbol}${item.amount.toFixed(2)}`, table_col5X + col5Width / 2, yPos, { align: 'center' });
      
      yPos += rowHeight;
    });
    
    // Totals Section - styled like reference (gap, lighter labels, consistent spacing)
    yPos += 20; // larger gap above totals block
    const totalsLabelX = pageWidth - 78; // slight extra inset
    const totalsValueX = pageWidth - 32; // right aligned value

    const labelColor = { r: 85, g: 96, b: 110 }; // muted blue-gray
    const valueColor = { r: 0, g: 0, b: 0 };

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.setTextColor(labelColor.r, labelColor.g, labelColor.b);

    const lineSpacing = 7; // vertical distance between rows
    const writeLine = (label: string, value: string, first = false) => {
      if (!first) yPos += lineSpacing;
      pdf.text(label, totalsLabelX, yPos);
      pdf.setTextColor(valueColor.r, valueColor.g, valueColor.b);
      pdf.text(value, totalsValueX, yPos, { align: 'right' });
      pdf.setTextColor(labelColor.r, labelColor.g, labelColor.b); // reset for next label
    };

    // Values formatting
    const subtotalVal = `${currencySymbol}${invoiceData.subtotal.toFixed(2)}`;
    const discountVal = invoiceData.discountType === 'percentage'
      ? `${invoiceData.discount || 0}%`
      : `${currencySymbol}${(invoiceData.discount || 0).toFixed(2)}`;
    const taxVal = invoiceData.taxType === 'percentage'
      ? `${invoiceData.tax || 0}%`
      : `${currencySymbol}${(invoiceData.tax || 0).toFixed(2)}`;
    const shippingVal = invoiceData.shipping ? `${invoiceData.shipping}` : '0'; // plain number per screenshot

    // Render lines
    writeLine('Subtotal', subtotalVal, true);
    writeLine('Discount', discountVal);
    writeLine('Tax', taxVal);
    writeLine('Shipping', shippingVal);

    // Separator before total
    yPos += lineSpacing;
    const separatorY = yPos - 4; // line appears above the Total row
    pdf.setDrawColor(170, 170, 170);
    pdf.setLineWidth(0.28);
    pdf.line(totalsLabelX - 8, separatorY, totalsValueX + 6, separatorY);

    // Total row
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.setTextColor(0, 0, 0);
    pdf.text('Total', totalsLabelX, yPos);
    pdf.text(`${currencySymbol}${invoiceData.total.toFixed(2)}`, totalsValueX, yPos, { align: 'right' });

  try {
    // Record bottom and draw outer border around PO/Details + Ship To + Table + Totals
    sectionOuterBottom = yPos + 8; // include some padding below total line
    pdf.setDrawColor(225, 225, 225);
    pdf.setLineWidth(0.35);
    pdf.roundedRect(sectionOuterX, sectionOuterTop, sectionOuterWidth, sectionOuterBottom - sectionOuterTop, 4, 4);
  } catch (error) {
    console.error('Error drawing border:', error);
    // Continue with PDF generation even if border fails
  }
    
    // Notes and Terms - stacked vertically at the bottom left
    if (invoiceData.terms || invoiceData.notes) {
      yPos += 25;
      const leftMargin = 28;
      const maxTextWidth = 140; // Reduced width to prevent overflow
      
      // TERMS section first
      if (invoiceData.terms) {
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(0, 0, 0);
        pdf.text('Terms', leftMargin, yPos);
        
        yPos += 7;
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9);
        pdf.setTextColor(0, 0, 0);
        // Allow full terms text with natural wrapping
        const termsLines = pdf.splitTextToSize(invoiceData.terms, maxTextWidth);
        termsLines.forEach((line: string) => {
          pdf.text(line, leftMargin, yPos);
          yPos += 5;
        });
        
        yPos += 5;
      }
      
      // NOTE section below Terms
      if (invoiceData.notes) {
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(0, 0, 0);
        pdf.text('Note', leftMargin, yPos);
        
        yPos += 7;
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9);
        pdf.setTextColor(0, 0, 0);
        // Allow full notes text with natural wrapping
        const notesLines = pdf.splitTextToSize(invoiceData.notes, maxTextWidth);
        notesLines.forEach((line: string) => {
          pdf.text(line, leftMargin, yPos);
          yPos += 5;
        });
      }
    }
    
    try {
      // Save the PDF with error handling
      pdf.save(`invoice-${invoiceData.invoiceNumber || 'new'}.pdf`);
      console.log('PDF saved successfully');
    } catch (error) {
      console.error('Error saving PDF:', error);
      // Try alternate method if first save fails
      try {
        const blob = pdf.output('blob');
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `invoice-${invoiceData.invoiceNumber || 'new'}.pdf`;
        link.click();
      } catch (backupError) {
        console.error('Backup save method also failed:', backupError);
        alert('Failed to download PDF. Please try again.');
      }
    }
  };

  return (
    <section>
      <div className="container mx-auto px-4">
        {currentView === 'form' ? (
          <InvoiceForm 
            onPreview={handlePreview} 
            initialData={invoiceData || undefined}
          />
        ) : (
          invoiceData && (
            <InvoicePreview 
              data={invoiceData} 
              onEdit={handleEdit}
              onDownload={handleStandardDownload}
              ref={previewRef}
            />
          )
        )}
      </div>
    </section>
  );
}