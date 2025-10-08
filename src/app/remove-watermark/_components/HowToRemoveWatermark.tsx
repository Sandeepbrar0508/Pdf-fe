import Image from 'next/image'
import React from 'react'
import { ExportImages } from '../../../../public/assets/images/ExportImages'

const HowToRemoveWatermark = () => {
    return (
        <section className="edit-intruction-section relative z-[1]">
            <div className="container relative">
                <div className="text-center space-y-1 mb-8 sm:mb-10">
                    <h2 className="title" data-aos="zoom-in">
                        How to Remove Watermark from PDF
                    </h2>
                    <p className="subtitle" data-aos="zoom-in">Follow these simple steps to remove watermarks from your PDF documents.</p>
                </div>
                <div className="grid md:grid-cols-[1.4fr_2fr] justify-center gap-8 lg:gap-[100px] items-center">
                    <div className="image-block" data-aos="fade-left">
                        <Image unoptimized src={ExportImages.EditInstructionImage1} alt="upload pdf" className="img-fluid mx-auto md:mx-0 md:ms-auto" height={350} width={350} />
                    </div>
                    <div className="content-block space-y-2 sm:space-y-3 2xl:space-y-5">
                        <h2 className="title" data-aos="zoom-in">
                            <span className='bg-[var(--primary)] w-[36px] h-[36px] md:w-[50px] md:h-[50px] text-white inline-flex justify-center rounded-full text-center items-center'>1</span> Upload
                        </h2>
                        <p className="subtitle" data-aos="zoom-in">
                            Upload your PDF file with watermarks. Our intelligent system will automatically detect the type of watermark and choose the best removal method.
                        </p>
                    </div>
                </div>
                <div className="grid md:grid-cols-[2fr_1.6fr] justify-center gap-8 lg:gap-[100px] items-center my-10">
                    <div className="content-block space-y-2 sm:space-y-3 2xl:space-y-5 order-2 lg:order-1">
                        <h2 className="title" data-aos="zoom-in">
                            <span className='bg-[var(--primary)] w-[36px] h-[36px] md:w-[50px] md:h-[50px] text-white inline-flex justify-center rounded-full text-center items-center'>2</span> AI Processing
                        </h2>
                        <p className="subtitle" data-aos="zoom-in">
                            Our advanced AI analyzes your document and applies the most effective watermark removal technique - whether it&apos;s layer-based, image-based, or hybrid processing.
                        </p>
                    </div>
                    <div className="image-block order-1 lg:order-2" data-aos="fade-left">
                        <Image unoptimized src={ExportImages.Processing} alt="processing" className="img-fluid mx-auto" height={350} width={400} />
                    </div>
                </div>
                <div className="grid md:grid-cols-[1.4fr_2fr] justify-center gap-8 lg:gap-[100px] items-center">
                    <div className="image-block" data-aos="fade-left">
                        <Image unoptimized src={ExportImages.DownloadFile} alt="download" className="img-fluid mx-auto md:mx-0 md:ms-auto" height={350} width={350} />
                    </div>
                    <div className="content-block space-y-2 sm:space-y-3 2xl:space-y-5">
                        <h2 className="title" data-aos="zoom-in">
                            <span className='bg-[var(--primary)] w-[36px] h-[36px] md:w-[50px] md:h-[50px] text-white inline-flex justify-center rounded-full text-center items-center'>3</span> Download
                        </h2>
                        <p className="subtitle" data-aos="zoom-in">
                            Download your clean PDF without watermarks. The document quality and formatting are preserved while removing unwanted watermarks completely.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default HowToRemoveWatermark