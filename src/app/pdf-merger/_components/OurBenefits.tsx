import React from 'react'
import { StarFillIcon } from '../../../../public/assets/icons/Icons'
import Link from 'next/link'

const OurBenefits = () => {
    const pupularList = [
        {
            title: 'PDF Editor',
            text: 'Edit PDF files for free. Fill & sign PDF. Add text, links, images and shapes. Edit existing PDF text. Annotate PDF',
            hrefLinks: '/editor'
        },
        {
            title: 'Delete Pages',
            text: 'Remove pages from a PDF document',
            hrefLinks: '/delete-pages'
        },
        {
            title: 'Merge',
            text: 'Combine multiple PDFs and images into one',
            hrefLinks: '/pdf-merger'
        },
        {
            title: 'Fill & Sign',
            text: 'Add signature to PDF. Fill out PDF forms',
            hrefLinks: '/sign-pdf'
        }
    ]
    return (
        <section className="our-benefits-section">
            <div className="container space-y-4 sm:space-y-8">
                <h2 className="title text-[var(--primary)] text-center" data-aos="zoom-in">Benefits of our PDF Merger</h2>
                <div className="grid sm:grid-cols-2 gap-4 sm:gap-y-6 sm:gap-x-8" data-aos="zoom-in">
                    {pupularList.map((res, index) => <Link href={res.hrefLinks} key={index} className="h-full block">
                        <div
                            className={`group relative cursor-pointer common-card bg-[var(--infoCard)] p-5 lg:p-7 
                        rounded-2xl overflow-hidden shadow-sm transition-all duration-500 ease-in-out hover:shadow-xl h-full space-y-2 sm:space-y-3`}
                        >
                            <span
                                aria-hidden
                                className="pointer-events-none absolute inset-0 rounded-2xl 
                            bg-gradient-to-r from-[var(--infoCard)] to-blue-200
                            opacity-0 transition-opacity duration-500 ease-in-out
                            group-hover:opacity-100 !mb-0"
                            />
                            <StarFillIcon className="relative z-10 h-10 w-10 md:h-[50px] md:w-[50px] mb-3 lg:mb-4 group-hover:scale-125 group-hover:rotate-6 transition-all duration-500 ease-in-out" />
                            <h5 className="relative z-10 text-lg lg:text-xl xl:text-2xl font-semibold">{res.title}</h5>
                            <p className="relative z-10 text-sm lg:text-base text-[var(--text-light)] 2xl:text-[20px] leading-7 2xl:leading-8">
                                {res.text}
                            </p>
                        </div>
                    </Link>
                    )}
                </div>
            </div>
        </section>
    )
}

export default OurBenefits