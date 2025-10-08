import React from "react";
import { ChevronRightFill } from "../../../../public/assets/icons/Icons";
import Image from "next/image";
import { ExportImages } from "../../../../public/assets/images/ExportImages";

export const FeaturesDetailSection = () => {
    const features = [
        "Convert Anywhere, Anytime",
        "100% Safe and Secure",
        "Fast and Easy Online Conversion",
        "Free Online Editor & Signature Features",
        "No Technical Know-how Needed",
    ];

    return (
        <section className="relative md:pt-[80px]">
            <div className="container">
                <div className="grid md:grid-cols-2 items-center gap-8 lg:gap-16 relative">
                    <div className="flex-shrink-0" data-aos="fade-left">
                        <Image
                            height={300}
                            width={340}
                            className="img-fluid mx-auto h-auto w-[70%] sm:w-[60%] md:w-[80%] 2xl:w-[65%]"
                            alt="error"
                            src={ExportImages.FeatureImage}
                        />
                    </div>

                    <div className="flex-1 space-y-5 sm:space-y-7">
                        <h2 className="title" data-aos="zoom-in">
                            Choose the Best PDF Editor
                        </h2>
                        <div className="space-y-4">
                            {features.map((feature, index) => (
                                <div
                                    key={index}
                                    className="flex items-center gap-3"
                                    data-aos="zoom-in"
                                >
                                    <ChevronRightFill className="min-w-[22px]"/>
                                    <span className="subtitle">
                                        {feature}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
