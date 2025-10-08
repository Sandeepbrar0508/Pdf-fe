// import CommonBanner from '@/components/CommonBanner';
import ReorderPdf from '@/components/ReorderPdf';
import { HowToReorder } from './_components/HowToReorder';
import KeyFeatures from './_components/KeyFeatures';
import BenefitsOfReorder from './_components/BenefitsOfReorder';
import { ReorderGetStarted } from './_components/ReorderGetStarted';

export default function ReorderPDFPage() {
  return (
    <>
      {/* Common banner section */}
      {/* <CommonBanner heading='Reorder PDF' subHeading='Reorder and save your PDF pages online for free' /> */}
      
      {/* upload input */}
      <ReorderPdf />
      
      {/* How to reorder section */}
      <HowToReorder/>

      {/* Key Features section */}
      <KeyFeatures/>

      {/* Benefits of reorder section */}
      <BenefitsOfReorder/>

      {/* Reorder get started section */}
      <ReorderGetStarted/>
    </>
  );
}
