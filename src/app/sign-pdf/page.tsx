"use client";

// import CommonBanner from "@/components/CommonBanner";
import UploadInput from "./_components/UploadInput";
import { WayToSignPdf } from "./_components/WayToSignPdf";
import HowToeSign from "./_components/HowToeSign";
import EsignMorePdfs from "./_components/EsignMorePdfs";
import SignAnywhere from "./_components/SignAnywhere";
import AddSignature from "./_components/AddSignature";

export default function SignPage() {

    return (
        <>
            {/* common banner section */}
            {/* <CommonBanner heading="Fill & Sign" subHeading="Your one-stop solution to filling out PDF forms and inserting signatures for authentication" /> */}
            {/* upload input */}
            <UploadInput />

            {/* way to sign pdf section */}
            <WayToSignPdf />

            {/* How to eSign pdf section */}
            <HowToeSign />

            {/* eSign more pdf's section */}
            <EsignMorePdfs />

            {/* Sign anywhere section */}
            <SignAnywhere/>

            {/* Add signature section */}
            <AddSignature/>
        </>
    );
}