import Image from 'next/image'
import React from 'react'
import { ExportImages } from '../../../../public/assets/images/ExportImages'

const EsignMorePdfs = () => {
    return (
        <section className="eSign-more-pdfs bottom-waves">
            <div className="container relative">
                <div className="grid md:grid-cols-[1.4fr_2fr] justify-center gap-8 lg:gap-[100px] items-center">
                    <div className="image-block" data-aos="fade-left">
                        <Image unoptimized src={ExportImages.EsignMoreImage} alt="error" className="img-fluid mx-auto md:mx-0 md:ms-auto w-[70%] sm:w-[50%] md:w-[100%] lg:w-[350px]" height={350} width={350} />
                    </div>
                    <div className="content-block space-y-2 sm:space-y-3 2xl:space-y-5">
                        <h2 className="title" data-aos="zoom-in">
                            E-Sign More Than PDFs
                        </h2>
                        <p className="subtitle" data-aos="zoom-in">
                            Upload Word, Excel, PowerPoint, or image files—our tool converts them automatically to PDFs, so you can sign any document securely and effortlessly.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default EsignMorePdfs