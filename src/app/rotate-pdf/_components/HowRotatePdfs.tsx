import Image from 'next/image'
import React from 'react'
import { ExportImages } from '../../../../public/assets/images/ExportImages'

const HowRotatePdfs = () => {
    return (
        <section className="edit-intruction-section relative z-[1]">
            <div className="container relative">
                <div className="text-center space-y-1 mb-8 sm:mb-10">
                    <h2 className="title" data-aos="zoom-in">
                        How to Rotate PDF pages
                    </h2>
                    <p className="subtitle" data-aos="zoom-in">Follow these simple steps to delete PDF pages.</p>
                </div>
                <div className="grid sm:grid-cols-[1.4fr_2fr] justify-center gap-8 lg:gap-[100px] items-center">
                    <div className="image-block" data-aos="fade-left">
                        <Image unoptimized src={ExportImages.EditInstructionImage1} alt="editinstructionimage"
                            className="img-fluid mx-auto h-auto w-[200px] sm:w-[250px] md:w-[300px] lg:w-[350px]"
                            height={350} width={350} />
                    </div>
                    <div className="content-block space-y-2 sm:space-y-3 2xl:space-y-5 text-center sm:text-start">
                        <h2 className="title" data-aos="zoom-in">
                            <span className='bg-[var(--primary)] w-[36px] h-[36px] md:w-[50px] md:h-[50px] text-white inline-flex justify-center rounded-full text-center items-center'>1</span> Upload
                        </h2>
                        <p className="subtitle" data-aos="zoom-in">
                            Upload the PDF file. A file rotation panel will appear. You can rotate all PDF pages at once or select only specific ones.
                        </p>
                    </div>
                </div>
                <div className="grid sm:grid-cols-[2fr_1.4fr] md:grid-cols-[2fr_1.6fr] justify-center gap-8 lg:gap-[100px] items-center my-10">
                    <div className="content-block space-y-2 sm:space-y-3 2xl:space-y-5 text-center sm:text-start order-2 sm:order-1">
                        <h2 className="title" data-aos="zoom-in">
                            <span className='bg-[var(--primary)] w-[36px] h-[36px] md:w-[50px] md:h-[50px] text-white inline-flex justify-center rounded-full text-center items-center'>2</span> Start Processing
                        </h2>
                        <p className="subtitle" data-aos="zoom-in">
                            PDF Merger provides PDF signature solutions across all major platforms including Windows 11, Windows 10, Mac, and iPhone. Get the free PDF Merger software and mobile app to sign important PDF documents on the go.
                        </p>
                    </div>
                    <div className="image-block order-1 sm:order-2" data-aos="fade-left">
                        <Image unoptimized src={ExportImages.Processing} alt="processing" className="img-fluid mx-auto h-auto w-[200px] sm:w-[250px] md:w-[300px] lg:w-[350px]" height={350} width={400} />
                    </div>
                </div>
                <div className="grid sm:grid-cols-[1.4fr_2fr] justify-center gap-8 lg:gap-[100px] items-center">
                    <div className="image-block" data-aos="fade-right">
                        <Image unoptimized src={ExportImages.Download} alt="download" className="img-fluid mx-auto h-auto w-[250px] md:w-[300px] lg:w-[350px]" height={350} width={350} />
                    </div>
                    <div className="content-block space-y-2 sm:space-y-3 2xl:space-y-5 text-center sm:text-start">
                        <h2 className="title" data-aos="zoom-in">
                            <span className='bg-[var(--primary)] w-[36px] h-[36px] md:w-[50px] md:h-[50px] text-white inline-flex justify-center rounded-full text-center items-center'>3</span> Download
                        </h2>
                        <p className="subtitle" data-aos="zoom-in">
                            Initiate the conversion once happy with the result. Wait a few seconds. You can download the file to your device now!
                        </p>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default HowRotatePdfs