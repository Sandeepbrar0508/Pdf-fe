import Image from 'next/image'
import React from 'react'
import { ExportImages } from '../../../../public/assets/images/ExportImages'

const HowToAddWatermark = () => {
    return (
        <section className="edit-intruction-section">
            <div className="container relative">
                <div className="grid md:grid-cols-[2fr_1.6fr] justify-center gap-8 lg:gap-[100px] items-center">
                    <div className="image-block" data-aos="fade-left">
                        <Image unoptimized src={ExportImages.UploadImagePdf} alt="add watermark step 1" className="img-fluid mx-auto" height={350} width={350} />
                    </div>
                    <div className="content-block space-y-2 sm:space-y-3 2xl:space-y-5">
                        <h2 className="title" data-aos="zoom-in">
                            <span className='bg-[var(--primary)] w-[36px] h-[36px] md:w-[50px] md:h-[50px] text-white inline-flex justify-center rounded-full text-center items-center'>1</span> Upload
                        </h2>
                        <p className="subtitle" data-aos="zoom-in">
                            Upload your PDF file to which you want to add a watermark. Our system supports various PDF sizes and formats.
                        </p>
                    </div>
                </div>
                <div className="grid md:grid-cols-[2fr_1.6fr] justify-center gap-8 lg:gap-[100px] items-center my-10">
                    <div className="content-block space-y-2 sm:space-y-3 2xl:space-y-5 order-2 lg:order-1">
                        <h2 className="title" data-aos="zoom-in">
                            <span className='bg-[var(--primary)] w-[36px] h-[36px] md:w-[50px] md:h-[50px] text-white inline-flex justify-center rounded-full text-center items-center'>2</span> Customize
                        </h2>
                        <p className="subtitle" data-aos="zoom-in">
                            Configure your watermark settings including text, position, opacity, rotation, color, and pattern. Choose from preset positions or set custom coordinates for precise placement.
                        </p>
                    </div>
                    <div className="image-block order-1 lg:order-2" data-aos="fade-left">
                        <Image unoptimized src={ExportImages.Processing} alt="add watermark step 2" className="img-fluid mx-auto" height={350} width={350} />
                    </div>
                </div>
                <div className="grid md:grid-cols-[2fr_1.6fr] justify-center gap-8 lg:gap-[100px] items-center">
                    <div className="image-block" data-aos="fade-left">
                        <Image unoptimized src={ExportImages.Download} alt="add watermark step 3" className="img-fluid mx-auto" height={350} width={350} />
                    </div>
                    <div className="content-block space-y-2 sm:space-y-3 2xl:space-y-5">
                        <h2 className="title" data-aos="zoom-in">
                            <span className='bg-[var(--primary)] w-[36px] h-[36px] md:w-[50px] md:h-[50px] text-white inline-flex justify-center rounded-full text-center items-center'>3</span> Download
                        </h2>
                        <p className="subtitle" data-aos="zoom-in">
                            Click &ldquo;Add Watermark&rdquo; to process your file. Once complete, download your watermarked PDF with all your custom settings applied while preserving the original document quality.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default HowToAddWatermark