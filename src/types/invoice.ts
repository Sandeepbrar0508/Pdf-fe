export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface InvoiceData {
  // Header information
  invoiceNumber: string;
  pos: string;
  invoiceDate: string;
  dueDate: string;
  
  // Logo
  logoUrl?: string;
  
  // Company/Personal information
  fromName: string;
  fromAddress: string;
  
  // Client information
  toName: string;
  toAddress: string;
  shipTo?: string;
  
  // Items
  items: InvoiceItem[];
  
  // Additional information
  notes: string;
  terms: string;
  
  // Calculated totals
  subtotal: number;
  discount: number;
  discountType: 'percentage' | 'fixed';
  tax: number;
  taxType: 'percentage' | 'fixed';
  shipping: number;
  total: number;
  
  // Currency
  currency?: string;
  
  // Additional fields that might be added
  additionalFields?: { [key: string]: string | number };
}

export interface InvoiceFormProps {
  onPreview: (data: InvoiceData) => void;
  initialData?: Partial<InvoiceData>;
}

export interface InvoicePreviewProps {
  data: InvoiceData;
  onEdit: () => void;
  onDownload: () => void;
}