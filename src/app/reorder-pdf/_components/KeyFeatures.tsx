import Image from 'next/image'
import React from 'react'
import { ExportImages } from '../../../../public/assets/images/ExportImages'
import { DeletePdfFillIcon, SelectPageFillIcon, UploadFillIcon } from '../../../../public/assets/icons/Icons'

const KeyFeatures = () => {
    const pdfList = [
        {
            title: 'Intuitive drag-and-drop interface for rearranging pages',
            fillIcon: <UploadFillIcon color='#F2EDFF' strokeColor={'#9161F7'} className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            borderColor: 'border-[var(--purple)]'
        },
        {
            title: 'Ability to insert, delete, and rotate pages with ease',
            fillIcon: <DeletePdfFillIcon color='#FFF4E0' strokeColor='#E79A0B' className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            borderColor: 'border-[var(--warning)]'
        },
        {
            title: 'Option to merge multiple PDF documents into one seamless file',
            fillIcon: <SelectPageFillIcon color='#E4FFEA' strokeColor='#28B446' className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            borderColor: 'border-[var(--success)]'
        },
    ]
    return (
        <section className="key-features-section relative lg:py-[100px]">
            <div className="container">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-center">
                    <div className="" data-aos="fade-left">
                        <Image src={ExportImages.HowToDeleteImage} alt="error" className="img-fluid mx-auto h-auto w-[250px] md:w-[100%] lg:w-[80%] xl:w-[65%] 2xl:w-[55%]" height={400} width={400} />
                    </div>

                    <div className="space-y-2">
                        <h2 className="title" data-aos="zoom-in">
                            Key Features
                        </h2>

                        <p className="subtitle mb-8" data-aos="zoom-in">
                            Our Rearrange Pages in PDF feature gives you the power to easily customize the order of the pages in your PDF files.
                        </p>

                        <div className="grid grid-cols-1 xl:grid-cols-1 gap-4">
                            {pdfList.map((res, index) => <div key={index} className={`group relative z-10 space-y-3 lg:space-y-4 sm:p-6 common-card bg-white !border-b-4 border border-transparent hover:border-[var(--primary)] hover: rounded-2xl shadow-md
                                !transition-all duration-500 ease-out cursor-pointer
                                hover:rotate-1 hover:-rotate-y-1 hover:scale-105`}>
                                <div className="card-header flex items-center gap-3 lg:gap-4">
                                    <div data-aos="zoom-in">{res.fillIcon}</div>
                                    <h5 data-aos="zoom-in" className={`text-md lg:text-xl xl:text-2xl font-medium sm:font-semibold text-[var(--primary)]`}>{res.title}</h5>
                                </div>
                            </div>)}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default KeyFeatures