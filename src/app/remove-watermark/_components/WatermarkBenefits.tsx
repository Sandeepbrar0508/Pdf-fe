import Image from 'next/image'
import React from 'react'
import { ExportImages } from '../../../../public/assets/images/ExportImages'

const WatermarkBenefits = () => {
    return (
        <section className="edit-intruction-section upper-waves">
            <div className="container relative">
                <div className="grid md:grid-cols-[1.4fr_2fr] justify-center gap-8 lg:gap-[100px] items-center">
                    <div className="image-block" data-aos="fade-left">
                        <Image unoptimized src={ExportImages.RotateOnline} alt="watermark removal benefits" className="img-fluid mx-auto md:mx-0 md:ms-auto" height={350} width={350} />
                    </div>
                    <div className="content-block space-y-2 sm:space-y-3 2xl:space-y-5">
                        <h2 className="title" data-aos="zoom-in">
                            Professional Watermark Removal
                        </h2>
                        <p className="subtitle" data-aos="zoom-in">
                            Remove watermarks from PDF documents with our advanced AI-powered tool. Whether it&apos;s text watermarks, image overlays, or layer-based watermarks, our intelligent system detects and removes them while preserving document quality and formatting. Perfect for cleaning up documents for professional use.
                        </p>
                        <ul className="space-y-2 text-sm sm:text-base text-gray-700">
                            <li className="flex items-center gap-2">
                                <span className="w-2 h-2 bg-[var(--primary)] rounded-full"></span>
                                Automatic watermark detection
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-2 h-2 bg-[var(--primary)] rounded-full"></span>
                                Preserves original document quality
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-2 h-2 bg-[var(--primary)] rounded-full"></span>
                                Works with multiple watermark types
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-2 h-2 bg-[var(--primary)] rounded-full"></span>
                                Fast and secure processing
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default WatermarkBenefits