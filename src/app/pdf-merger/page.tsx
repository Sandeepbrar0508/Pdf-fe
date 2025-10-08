'use client';
import { Suspense } from 'react';
import PdfMerger from './_components/PdfMerger';
import HowToConvert from './_components/HowToConvert';
// import CommonBanner from '@/components/CommonBanner';
import MergeOnlineToFree from './_components/MergeOnlineToFree';
import OurBenefits from './_components/OurBenefits';
import CombinePdf from './_components/CombinePdf';


export default function Home() {

  return (
    <Suspense fallback={<div>Loading...</div>}>

      {/* banner-section */}
      {/* <CommonBanner heading='Merge PDF Files ' subHeading='Combine multiple PDFs and images into one' /> */}

      {/* pdf editor section */}
      <PdfMerger />

      {/* how to convert section */}
      <HowToConvert />

      {/* merge online to free */}
      <MergeOnlineToFree />

      {/* Our benefits section */}
      <OurBenefits />

      {/* Combine pdf section */}
      <CombinePdf />

    </Suspense>
  );
}