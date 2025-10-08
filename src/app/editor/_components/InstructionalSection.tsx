import React from "react";
import { ExportImages } from "../../../../public/assets/images/ExportImages";
import Image from "next/image";

export const InstructionalSection = () => {
    const instructionalData = [
        {
            title: "Teachers and students",
            description:
                "Seamlessly share and review lesson plans and learning resources.",
            icon: ExportImages.TeacherStudent,
        },
        {
            title: "Professionals",
            description:
                "Use advanced formatting tools and edit text directly to fast-track processes.",
            icon: ExportImages.Prefessionals,
        },
        {
            title: "C-suites",
            description:
                "Level up productivity with executive-level tools, unlimited seats and a dedicated success manager.",
            icon: ExportImages.Csuites,
        },
    ];
    return (
        <section className="w-full bg-[#f8fbff] sm:py-[60px] md:mt-10">
            <div className="container">
                <h2 className="text-center title mb-[40px] sm:mb-[80px]" data-aos="zoom-in">
                    PDF Editing For Everyone
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 max-w-[1400px] mx-auto">
                    {instructionalData.map((item, index) => (
                        <div
                            key={index}
                        >
                            <div className="flex flex-col items-center text-center p-0">
                                <div data-aos="fade-left" className="relative mb-4 h-[150px] w-[150px] flex items-center justify-center">
                                    <Image
                                        height={200}
                                        width={200}
                                        alt={item.title}
                                        src={item.icon}
                                        className="h-full w-full object-contain"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <h3 data-aos="zoom-in" className="font-semibold text-[var(--primary)] text-lg sm:text-xl">
                                        {item.title}
                                    </h3>
                                    <p data-aos="zoom-in" className="subtitle text-center max-w-[291px]">
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};
