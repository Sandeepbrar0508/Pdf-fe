'use client';
import ConvertPdfSteps from '@/components/ConvertPdfSteps';
import WordToPdf from '@/components/WordToPdf';
import { useState } from 'react';
import { ExportImages } from '../../../public/assets/images/ExportImages';
import WhyChooseMerge from './_components/WhyChoosePdfMerge';
import { useRouter } from 'next/navigation';
import Image from "next/image";

export default function WordToPdfPage() {
  const [mounted] = useState(false);
  const router = useRouter();
  return (
    <>
      <WordToPdf />

      {/* Convert process */}
      <ConvertPdfSteps title='How to convert Word to Pdf' image={ExportImages.WordToPdfImage} bgColor={''} />

      {/* why choose pdf merge */}
      <WhyChooseMerge />
      <section className="convert-pdf-documents">
        <div className="container">
          <div className="grid lg:grid-cols-2 xl:grid-cols-[1fr_1fr] gap-8 items-center sm:max-w-[90%] mx-auto">
            <div className="image-block order-2 lg:order-1">
              <Image src={ExportImages.PdfWord} alt="error" className="img-fluid me-auto" height={450} width={500} />
            </div>
            <div className="content-block order-1 lg:order-2">
              <h2 className="title sm:leading-12 mb-2 sm:mb-4">
                Easily Convert Word to PDF Format
              </h2>
              <p className="subtitle mb-0 sm:mb-6 2xl:mb-7 leading-7 sm:leading-8">
                PDFs are perhaps the best document format when you are publishing online because the format of a PDF file looks the same on any device. Our PDF converter will quickly and easily convert your DOC or DOCX file to PDF, whether your file contains images, text, or both. And, your file does not need to be an MS Word file, it can be a variety of text documents and file formats. <br/>

Our free online converter can convert Word to PDF uses top-of-the-line conversion technology. It is fine if your document is one page or one hundred pages. Our PDF converter moves through the pages quickly and converts your document without compromising quality.
              </p>
            </div>
          </div>
        </div>
      </section>
      {/* Why trust pdf section */}
      <section className="convert-pdf-section sm:py-[80px]">
        <div className="container">
          {/* <div className="why-trust-pdf-banner"> */}
          <div className="text-center relative mx-auto md:max-w-[70%] xl:max-w-[55%]">
            <h2
              {...(mounted ? { 'data-aos': "zoom-in" } : {})}
              className="title mb-2 sm:mb-6"
            >
              <span className="text-[var(--blue)]">Convert PDFs</span> or any file now
            </h2>
            <p
              {...(mounted ? { 'data-aos': "zoom-in" } : {})}
              className="subtitle text-[var(--text-light)] leading-7 sm:leading-8"
            >
              Our software makes file conversions from PDFs to any files fast and simple.
              Just upload a PDF or another document type to get started.
            </p>
            <button
              {...(mounted ? { 'data-aos': "zoom-in" } : {})}
              className="btn btn-danger px-10 mx-auto mt-4 sm:mt-7"
              onClick={() => router.push('/')}
            >
              Let&apos;s Get Started
            </button>
          </div>
          {/* </div> */}
        </div>
      </section>
    </>
  );
}
