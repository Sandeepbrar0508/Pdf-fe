import Image from "next/image";
import React from "react";
import { ExportImages } from "../../../../public/assets/images/ExportImages";
import { ArrowRightFill } from "../../../../public/assets/icons/Icons";
import Link from "next/link";

export const EditInstruction = () => {
    const steps = [
        {
            number: "1",
            title: "Upload",
            description:
                "Click the 'Upload your PDF' button below, or sign up using the 'Try for free' button in the top right.",
            image: ExportImages.EditInstructionImage1,
        },
        {
            number: "2",
            title: "Open",
            description:
                "Your PDF will open inside the Pdf Merger editor. From here, you can select the tool you're looking for.",
            image: ExportImages.EditInstructionImage2,
        },
        {
            number: "3",
            title: "Edit",
            description:
                "Make your edits: freehand draw, highlight, comment, edit PDF text and much more – all for free!",
            image: ExportImages.EditInstructionImage3,
        },
        {
            number: "4",
            title: "Save & share",
            description:
                "Share your working document via Pdf Merger, sync it to Google Drive, print it or save to your computer.",
            image: ExportImages.EditInstructionImage4,
        },
    ];
    return (
        <section className="edit-intruction-section">
            <div className="container">
                <h2 className="title mb-6 sm:mb-10 leading-8 lg:leading-12 text-center" data-aos="zoom-in">
                    How to edit PDFs with PDF <br className="inline md:hidden"/> Merger
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                    {steps.map((step, index) => (
                        <div
                            key={index}
                            className="bg-[var(--infoCard)] border-none rounded-[30px] p-3 sm:p-4"
                        >
                            <div data-aos="fade-left" className="relative h-[200px] sm:h-[240px] xl:h-[280px] flex flex-col p-4 sm:p-6 justify-center items-center bg-white rounded-[24px_24px_0px_0px] overflow-hidden">
                                <Image src={step.image} height={200} width={200} alt='error' className="img-fluid h-full w-full object-contain mx-auto" />
                            </div>
                            <div className="pt-5 sm:pt-6 p-2">
                                <div className="flex items-center gap-3 mb-3 sm:mb-4">
                                    <div data-aos="zoom-in" className="flex-shrink-0 h-[34px] w-[34px] md:w-[40px] md:h-[40px] bg-[var(--primary)] rounded-full flex items-center justify-center">
                                        <span className="font-semibold text-white text-xl">
                                            {step.number}
                                        </span>
                                    </div>
                                    <h3 data-aos="zoom-in" className="font-semibold text-[var(--primary)] text-lg md:text-2xl">
                                        {step.title}
                                    </h3>
                                </div>

                                <p data-aos="zoom-in" className="text-[var(--text-light)] text-sm sm:text-base leading-6 sm:leading-7">
                                    {step.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-8 sm:mt-10">
                    <Link href={"#"}>
                        <button className="btn gap-4 mx-auto btn-danger" data-aos="zoom-in">
                            Upload Your PDF
                            <ArrowRightFill size={24} color="#ffffff" />
                        </button>
                    </Link>
                </div>
            </div>
        </section>
    );
};
