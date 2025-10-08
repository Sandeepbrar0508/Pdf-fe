declare module 'html2pdf.js' {
    type Html2PdfOptions = Partial<{
      margin: number | number[];
      filename: string;
      image: {
        type: string;
        quality: number;
      };
      html2canvas: {
        scale: number;
      };
      jsPDF: {
        unit: string;
        format: string | number[];
        orientation: string;
      };
    }>;
  
    const html2pdf: () => {
      from: (element: HTMLElement) => {
        set: (options: Html2PdfOptions) => {
          save: () => void;
        };
      };
    };
  
    export default html2pdf;
  }
  