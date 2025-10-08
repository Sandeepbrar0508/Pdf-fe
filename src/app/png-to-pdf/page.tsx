'use client';
import ConvertPdfSteps from '@/components/ConvertPdfSteps';
import { useState } from 'react';
import { ExportImages } from '../../../public/assets/images/ExportImages';
import WhyChooseMerge from './_components/WhyChoosePdfMerge';
import { useRouter } from 'next/navigation';
import PngToPdf from '@/components/PngToPdf';
import BenefitConverter from './_components/BenefitConverter';

export default function WordToPdfPage() {
  const [mounted] = useState(false);
  const router = useRouter();
  return (
    <>
      <PngToPdf />

      {/* Convert process */}
      <ConvertPdfSteps title='How to convert PNG to PDF' image={ExportImages.PngtoPdf} bgColor={''} />
      <BenefitConverter />
      {/* why choose pdf merge */}
      <WhyChooseMerge />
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
