import Image from 'next/image'
import React from 'react'
import { ExportImages } from '../../../../public/assets/images/ExportImages'

const WatermarkBenefits = () => {
    return (
        <section className="edit-intruction-section upper-">
            <div className="container relative">
                <div className="grid md:grid-cols-[1.4fr_2fr] justify-center gap-8 lg:gap-[100px] items-center">
                    <div className="image-block" data-aos="fade-left">
                        <Image unoptimized src={ExportImages.RotateOnline} alt="watermark addition benefits" className="img-fluid mx-auto" height={350} width={350} />
                    </div>
                    <div className="content-block space-y-2 sm:space-y-3 2xl:space-y-5">
                        <h2 className="title" data-aos="zoom-in">
                            Professional Document Protection
                        </h2>
                        <p className="subtitle" data-aos="zoom-in">
                            Add custom watermarks to your PDF documents for branding, copyright protection, or document status indication. Our advanced system ensures high-quality results with complete customization control.
                        </p>
                        <ul className="list space-y-1" data-aos="zoom-in">
                            <li className="flex items-center gap-2">
                                <span className="w-2 h-2 bg-[var(--primary)] rounded-full"></span>
                                Customizable text, position, and appearance
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-2 h-2 bg-[var(--primary)] rounded-full"></span>
                                Multiple pattern options (single, diagonal, grid)
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-2 h-2 bg-[var(--primary)] rounded-full"></span>
                                Adjustable opacity and rotation
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-2 h-2 bg-[var(--primary)] rounded-full"></span>
                                Professional quality output
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default WatermarkBenefits