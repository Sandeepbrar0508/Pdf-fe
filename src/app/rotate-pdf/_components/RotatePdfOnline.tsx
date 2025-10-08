import Image from 'next/image'
import React from 'react'
import { ExportImages } from '../../../../public/assets/images/ExportImages'

const RotatePdfOnline = () => {
    return (
        <section className="edit-intruction-section upper-waves">
            <div className="container relative">
                <div className="grid sm:grid-cols-[1.4fr_2fr] justify-center gap-8 lg:gap-[100px] items-center">
                    <div className="image-block" data-aos="fade-left">
                        <Image unoptimized src={ExportImages.RotateOnline} alt="editinstructionimage" className="img-fluid mx-auto h-auto w-[250px] md:w-[300px] lg:w-[350px]" height={350} width={350} />
                    </div>
                    <div className="content-block space-y-2 sm:space-y-3 2xl:space-y-5 text-center sm:text-start">
                        <h2 className="title" data-aos="zoom-in">
                            The ultimate way to rotate PDF online
                        </h2>
                        <p className="subtitle" data-aos="zoom-in">
                            If you&apos;ve ever needed a reliable PDF turner to get the job done quickly, PDF Merger is the perfect tool for you. Our team has spent countless hours developing a PDF flipper that is not only fast but also secure. It allows anyone to change PDF orientation easily without any technical knowledge. You can permanently rotate PDF pages and save them in various formats within seconds!
                        </p>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default RotatePdfOnline