// import CommonBanner from '@/components/CommonBanner';
import RotatePdf from '@/components/RotatePdf';
import HowRotatePdfs from './_components/HowRotatePdfs';
import RotatePdfOnline from './_components/RotatePdfOnline';
import WhyChooseMerge from './_components/WhyChooseMerge';
import WhyRotatePdf from './_components/WhyRotatePdf';

export default function RotatePDFPage() {
  return (
    <>
    {/* <CommonBanner heading="Rotate PDF" subHeading="Rotate and save your PDF pages online for free" /> */}
    <RotatePdf />

    <HowRotatePdfs />

    <RotatePdfOnline />

    <WhyChooseMerge />

    <WhyRotatePdf />
    </>
  );
}
