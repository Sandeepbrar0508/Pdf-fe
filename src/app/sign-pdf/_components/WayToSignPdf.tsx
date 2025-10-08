import Image from "next/image";
import React, { JSX } from "react";
import { ExportImages } from "../../../../public/assets/images/ExportImages";
import { ChevronRightFill } from "../../../../public/assets/icons/Icons";

export const WayToSignPdf = (): JSX.Element => {
    const features = [
        "Use the “Text” option to type your signature in.",
        "Turn to the “Draw” option to use your mouse, touchpad, or touchscreen to freehand draw the signature to electronically sign PDF.",
        "Click the “Image” button to upload a picture of JPG, JPEG, and PNG formats to use as an e-signature.",
    ];

    return (
        <section className="bottom-waves md:my-[14px]">
            <div className="container relative">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 items-center">
                    <div className="" data-aos="fade-left">
                        <Image src={ExportImages.WayToSign} alt="error" className="img-fluid mx-auto h-auto w-[80%] md:w-[100%] lg:w-[80%]" height={400} width={500} />
                    </div>

                    <div className="space-y-3">
                        <h2 className="title" data-aos="zoom-in">
                            3 ways to sign a PDF with PDF Merger
                        </h2>

                        <p className="subtitle mb-5" data-aos="zoom-in">
                            Document work shouldn&apos;t be hard. That&apos;s why we&apos;ve simplified PDF editing, so you can have the freedom and flexibility to do anything you want with your professional documents.
                        </p>

                        <div className="space-y-4 sm:space-y-5">
                            {features.map((feature, index) => (
                                <p
                                    key={index}
                                    data-aos="zoom-in"
                                    className="subtitle flex items-center gap-2"
                                >
                                    <span><ChevronRightFill /></span>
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
