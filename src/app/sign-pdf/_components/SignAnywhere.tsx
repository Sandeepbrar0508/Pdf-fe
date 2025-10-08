import Image from 'next/image'
import React from 'react'
import { ExportImages } from '../../../../public/assets/images/ExportImages'

const SignAnywhere = () => {
    return (
        <section className="sign-anywhere relative">
            <div className="container">
                <div className="grid md:grid-cols-[2fr_1.6fr] justify-center gap-8 lg:gap-[100px] items-center">
                    <div className="content-block space-y-2 sm:space-y-3 2xl:space-y-5 order-2 lg:order-1">
                        <h2 className="title" data-aos="zoom-in">
                            Sign PDFs Anywhere
                        </h2>
                        <p data-aos="zoom-in" className="subtitle">
                            PDF Merger provides PDF signature solutions across all major platforms including Windows 11, Windows 10, Mac, and iPhone. Get the free PDF Merger software and mobile app to sign important PDF documents on the go.
                        </p>
                    </div>
                    <div className="image-block order-1 lg:order-2" data-aos="fade-left">
                        <Image unoptimized src={ExportImages.SignAnywhereImage} alt="error" className="img-fluid mx-auto w-[80%] md:w-full lg:w-[400px]" height={350} width={400} />
                    </div>
                </div>
            </div>
        </section>
    )
}

export default SignAnywhere