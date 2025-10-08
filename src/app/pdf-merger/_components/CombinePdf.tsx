import Image from 'next/image'
import React from 'react'
import { ExportImages } from '../../../../public/assets/images/ExportImages'

const CombinePdf = () => {
    return (
        <section className="combine-pdf-section bg-[var(--primaryCard)] sm:mt-10">
            <div className="container">
                <div className="grid sm:grid-cols-[2fr_1fr] gap-10 lg:gap-16 items-center">
                    <div className="content-block space-y-2 me-auto sm:space-y-3 2xl:space-y-5">
                        <h2 className="title md:mb-4" data-aos="zoom-in">
                            Why choose PDF Merger online to combine PDF
                        </h2>
                        <p className='leading-7 xl:leading-8 text-sm xl:text-lg text-[var(--text-light)] mb-2' data-aos="zoom-in">
                            In a world where digital is evolving rapidly, Merge PDF has carved out a place among the giants. With essential tools for professionals or individuals looking to efficiently manage their files, Merge PDF offers cutting-edge technology.
                        </p>
                        <p className='leading-7 xl:leading-8 text-sm xl:text-lg text-[var(--text-light)]' data-aos="zoom-in">
                            Using the PDF merge tool, you can easily combine PDF documents in the sequence you want. Imagine a file crafted just the way you pictured it! Experience the power of Merge PDF&apos;s converting technology and unlock the potential of your work.
                        </p>
                    </div>
                    <div className="image-block mx-auto lg:mx-0 md:me-auto" data-aos="fade-right">
                        <Image unoptimized src={ExportImages.CombinePdf} alt="error" className="img-fluid h-auto w-[200px] sm:w-full lg:w-[220px] mx-auto" height={324} width={280} />
                    </div>
                </div>
            </div>
        </section>
    )
}

export default CombinePdf