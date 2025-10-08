import Image from "next/image";
import React from "react";
import { ExportImages } from "../../../../public/assets/images/ExportImages";

export const HowToReorder = () => {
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
        }
    ];
    return (
        <section className="edit-intruction-section bottom-waves">
            <div className="container relative">
                <div className="text-center space-y-1 mb-8 sm:mb-10">
                    <h2 className="title" data-aos="zoom-in">
                        How to Reorder PDF pages
                    </h2>
                    <p className="subtitle" data-aos="zoom-in">Follow these simple steps to Reorder PDF pages.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 place-items-center gap-4 md:gap-10">
                    {steps.map((step, index) => (
                        <div
                            key={index}
                            className="bg-[var(--infoCard)] border-none cursor-pointer rounded-[30px] p-3 sm:p-4 xl:w-[380px] transform transition-all duration-500 hover:scale-100 hover:shadow-2xl hover:-translate-y-2"
                        >
                            <div
                                data-aos="fade-left"
                                className="relative h-[200px] sm:h-[240px] xl:h-[280px] flex flex-col p-3 sm:p-6 justify-center items-center bg-white rounded-[24px_24px_0px_0px] overflow-hidden group"
                            >
                                <Image
                                    src={step.image}
                                    height={200}
                                    width={200}
                                    alt='error'
                                    className="img-fluid h-full w-full object-contain mx-auto transition-transform duration-500 group-hover:scale-110"
                                />
                            </div>
                            <div className="pt-5 sm:pt-6 p-2">
                                <div className="flex items-center gap-3 mb-3 sm:mb-4">
                                    <div
                                        data-aos="zoom-in"
                                        className="flex-shrink-0 h-[34px] w-[34px] md:w-[40px] md:h-[40px] bg-[var(--primary)] rounded-full flex items-center justify-center transition-all duration-500 group-hover:bg-[var(--secondary)]"
                                    >
                                        <span className="font-semibold text-white text-xl">
                                            {step.number}
                                        </span>
                                    </div>
                                    <h3
                                        data-aos="zoom-in"
                                        className="font-semibold text-[var(--primary)] text-lg md:text-2xl transition-colors duration-500 group-hover:text-[var(--secondary)]"
                                    >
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
            </div>
        </section>
    );
};
