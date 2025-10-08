'use client';

// import CommonBanner from '@/components/CommonBanner';

import HowToDelete from './_components/HowToDelete';
import WhyChooseMerge from './_components/WhyChooseMerge';
import { DeletePages } from './_components/DeletePage';
import DeletePdfPagesBackend from '@/components/DeletePdfPagesBackend';



export default function DeletePage() {
  return <>

    {/* common-banner */}
    {/* <CommonBanner heading='Delete PDF Pages' subHeading='Delete PDF page online in just a few clicks' /> */}

    {/* Delete upload page */}
    {/* <DeletePdfPages /> */}
    <DeletePdfPagesBackend/>

    {/* How to delete section */}
    <HowToDelete/>

    {/* Why Choose pdf merge section */}
    <WhyChooseMerge/>

    {/* Get started section */}
    <DeletePages/>
  </>;
}
