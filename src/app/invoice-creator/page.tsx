"use client";

import { useState } from 'react';
import InvoiceCreator from '../../components/InvoiceCreator';

export default function InvoiceCreatorPage() {
  const [showInvoiceCreator, setShowInvoiceCreator] = useState(false);

  const handleStartCreating = () => {
    setShowInvoiceCreator(true);
  };

  if (showInvoiceCreator) {
    return <InvoiceCreator />;
  }

  return (
    <section className="upload-field common-bg h-full" data-aos="zoom-in">
      <div className="container">
        <div className="upload-pdf-container">
          <div className="upload-pdf">
            <div className="max-w-2xl mx-auto text-center">
              <div
                className="cursor-pointer"
                onClick={handleStartCreating}
              >
                <div className="flex flex-col items-center space-y-6">
                  {/* Invoice Icon */}
                  <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center">
                    <svg
                      width="48"
                      height="48"
                      viewBox="0 0 48 48"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M8 6C6.89543 6 6 6.89543 6 8V40C6 41.1046 6.89543 42 8 42H40C41.1046 42 42 41.1046 42 40V15.4142C42 14.8838 41.7893 14.3759 41.4142 13.9858L29.0858 1.65736C28.6957 1.26732 28.1878 1.05669 27.6574 1.05669H8V6Z"
                        fill="white"
                        stroke="#3B82F6"
                        strokeWidth="2"
                      />
                      <path
                        d="M28 2V9C28 9.55228 28.4477 10 29 10H36"
                        fill="none"
                        stroke="#3B82F6"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M12 18H36M12 24H36M12 30H24M12 36H24"
                        stroke="#3B82F6"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <circle
                        cx="33"
                        cy="33"
                        r="6"
                        fill="#3B82F6"
                      />
                      <path
                        d="M31 33L32.5 34.5L35 31.5"
                        stroke="white"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  {/* Content */}
                  <div className="space-y-4">
                    <h2 className='title mb-1'>Invoice Creator</h2>
                    <p className='subtitle xl:text-base text-[var(--text-light)]'>
                      Create professional invoices with ease. Add your company details, client information, and line items.
                    </p>
                  </div>

                  {/* Features */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-gray-600 max-w-lg mx-auto">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Professional Design
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      PDF Download
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Tax & Discount
                    </div>
                  </div>

                  {/* CTA Button */}
                  <button className='btn btn-danger px-8 !mb-0'>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 5L12 19M5 12L19 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Start Creating Invoice
                  </button>
                </div>
              </div>

              {/* Additional Info */}
              <div className="mt-8 text-center">
                <p className="lg:max-w-[100%] text-sm text-center leading-6 mx-auto sm:leading-7 mt-6 text-[var(--text-light)]">
                  No sign-up required. Create unlimited invoices with logo upload, tax calculations,
                  discounts, and professional PDF generation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    // <section className="min-h-screen bg-gray-50 py-12" data-aos="zoom-in">
    //   <div className="container mx-auto px-4">
    //     <div className="max-w-2xl mx-auto text-center">
    //       <div 
    //         className="cursor-pointer transition-transform hover:scale-105"
    //         onClick={handleStartCreating}
    //       >
    //         <div className="bg-white rounded-2xl shadow-lg p-12 border border-gray-200 hover:shadow-xl transition-shadow">
    //           <div className="flex flex-col items-center space-y-6">
    //             {/* Invoice Icon */}
    //             <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center">
    //               <svg
    //                 width="48"
    //                 height="48"
    //                 viewBox="0 0 48 48"
    //                 fill="none"
    //                 xmlns="http://www.w3.org/2000/svg"
    //               >
    //                 <path
    //                   d="M8 6C6.89543 6 6 6.89543 6 8V40C6 41.1046 6.89543 42 8 42H40C41.1046 42 42 41.1046 42 40V15.4142C42 14.8838 41.7893 14.3759 41.4142 13.9858L29.0858 1.65736C28.6957 1.26732 28.1878 1.05669 27.6574 1.05669H8V6Z"
    //                   fill="white"
    //                   stroke="#3B82F6"
    //                   strokeWidth="2"
    //                 />
    //                 <path
    //                   d="M28 2V9C28 9.55228 28.4477 10 29 10H36"
    //                   fill="none"
    //                   stroke="#3B82F6"
    //                   strokeWidth="2"
    //                   strokeLinecap="round"
    //                   strokeLinejoin="round"
    //                 />
    //                 <path
    //                   d="M12 18H36M12 24H36M12 30H24M12 36H24"
    //                   stroke="#3B82F6"
    //                   strokeWidth="2"
    //                   strokeLinecap="round"
    //                 />
    //                 <circle
    //                   cx="33"
    //                   cy="33"
    //                   r="6"
    //                   fill="#3B82F6"
    //                 />
    //                 <path
    //                   d="M31 33L32.5 34.5L35 31.5"
    //                   stroke="white"
    //                   strokeWidth="2"
    //                   strokeLinecap="round"
    //                   strokeLinejoin="round"
    //                 />
    //               </svg>
    //             </div>

    //             {/* Content */}
    //             <div className="space-y-4">
    //               <h1 className="text-3xl font-bold text-gray-900">Invoice Creator</h1>
    //               <p className="text-lg text-gray-600 max-w-md mx-auto">
    //                 Create professional invoices with ease. Add your company details, client information, and line items.
    //               </p>
    //             </div>

    //             {/* Features */}
    //             <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-gray-600 max-w-lg mx-auto">
    //               <div className="flex items-center gap-2">
    //                 <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
    //                   <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
    //                 </svg>
    //                 Professional Design
    //               </div>
    //               <div className="flex items-center gap-2">
    //                 <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
    //                   <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
    //                 </svg>
    //                 PDF Download
    //               </div>
    //               <div className="flex items-center gap-2">
    //                 <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
    //                   <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
    //                 </svg>
    //                 Tax & Discount
    //               </div>
    //             </div>

    //             {/* CTA Button */}
    //             <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-colors shadow-lg hover:shadow-xl flex items-center gap-3">
    //               <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    //                 <path d="M12 5L12 19M5 12L19 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    //               </svg>
    //               Start Creating Invoice
    //             </button>
    //           </div>
    //         </div>
    //       </div>

    //       {/* Additional Info */}
    //       <div className="mt-8 text-center">
    //         <p className="text-sm text-gray-500 max-w-lg mx-auto">
    //           No sign-up required. Create unlimited invoices with logo upload, tax calculations, 
    //           discounts, and professional PDF generation.
    //         </p>
    //       </div>
    //     </div>
    //   </div>
    // </section>
  );
}