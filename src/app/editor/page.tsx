"use client";
// import CommonBanner from "@/components/CommonBanner";
import EditUploadInput from "./_components/UploadInput";
import { PdfEditingSection } from "./_components/PdfEditing";
import { EditInstruction } from "./_components/EditInstruction";
import { InstructionalSection } from "./_components/InstructionalSection";
import { FeaturesDetailSection } from "./_components/FeaturesDetailSection";

export default function EditPage() {

  return (
    <>
    {/* Common Banner */}
    {/* <CommonBanner heading="PDF Editor" subHeading="Edit PDF files for free. Fill & sign PDF"/> */}
      {/* Upload inputs */}
      <EditUploadInput />

      {/* Pdf Editing section */}
      <PdfEditingSection/>

      {/* Edit Instruction section */}
      <EditInstruction/>

      {/* Instructional section */}
      <InstructionalSection/>

      {/* Feature Details Section */}
      <FeaturesDetailSection/>
    </>
  );
}