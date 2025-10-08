import Image from "next/image";
import React, { JSX } from "react";
import { ExportImages } from "../../../../public/assets/images/ExportImages";
import { ChevronRightFill } from "../../../../public/assets/icons/Icons";

export const PdfEditingSection = (): JSX.Element => {
    const features = [
        "Edit PDFs quickly across Mac, Windows, and mobile",
        "Organize documents easily with integrated cloud storage",
        "Benefit from Swiss-engineered security",
    ];

    return (
        <section className="lg:my-10">
            <div className="container">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 sm:gap-12 items-center">
                    <div className="" data-aos="fade-left">
                        <Image src={ExportImages.PdfEditing} alt="error" className="img-fluid mx-auto h-auto w-[70%] md:w-full xl:w-[80%] 2xl:w-[70%]" height={400} width={500} />
                    </div>

                    <div className="space-y-3">
                        <h2 className="title" data-aos="zoom-in">
                            Edit Your PDFs—The Easy Way
                        </h2>

                        <p className="subtitle mb-5" data-aos="zoom-in">
                            Document work shouldn&apos;t be hard. That&apos;s why we&apos;ve
                            simplified PDF editing, so you can have the freedom and
                            flexibility to do anything you want with your professional
                            documents.
                        </p>

                        <div className="space-y-3 sm:space-y-5">
                            {features.map((feature, index) => (
                                <p
                                    key={index}
                                    data-aos="zoom-in"
                                    className="subtitle flex items-center gap-2"
                                >
                                   <span> <ChevronRightFill /></span>
                                    {feature}
                                </p>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
