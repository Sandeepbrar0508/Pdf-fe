import Image from 'next/image'
import React from 'react'
import { ExportImages } from '../../../../public/assets/images/ExportImages'
import { DeletePdfFillIcon, SelectPageFillIcon, UploadFillIcon } from '../../../../public/assets/icons/Icons'

const HowToDelete = () => {
    const pdfList = [
        {
            title: 'Upload',
            text: "Drop a PDF file into the dropzone above or click the 'Upload' button.",
            fillIcon: <UploadFillIcon color='#F2EDFF' strokeColor={'#9161F7'} className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            textColor: "text-[var(--purple)]",
            borderColor: "border-[var(--purple)]"
        },
        {
            title: 'Select Page Tools',
            text: 'Sign-in and select ‘Page Tools’ in the left navigation bar of the editor.',
            fillIcon: <SelectPageFillIcon className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            textColor: "text-[var(--warning)]",
            borderColor: "border-[var(--warning)]"
        },
        {
            title: 'Delete a Page',
            text: 'From here hover over a page and select ‘Delete page’.',
            fillIcon: <DeletePdfFillIcon className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            textColor: "text-[var(--success)]",
            borderColor: "border-[var(--success)]"
        },
    ]
    return (
        <section className="how-t-delete-section">
            <div className="container relative">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                    <div data-aos="fade-left" className="">
                        <Image src={ExportImages.HowToDeleteImage} alt="error" className="img-fluid mx-auto h-auto w-[70%] sm:w-[60%] md:w-[100%] lg:w-[80%] xl:w-[55%]" height={400} width={400} />
                    </div>

                    <div className="space-y-2">
                        <h2 className="title" data-aos="zoom-in">
                            How to Delete PDF Pages
                        </h2>

                        <p data-aos="zoom-in" className="subtitle mb-5">
                            Follow these simple steps to delete PDF pages.
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-1 gap-4">
                            {pdfList.map((res, index) => <div
                                key={index}
                                data-aos="slide-up"
                                data-aos-duration="800"
                                data-aos-easing="ease-out-back"
                                className={`
                                    group space-y-3 lg:space-y-4 sm:p-6 common-card bg-white border border-b-4 border-transparent rounded-2xl shadow-md
                                    !transition-all duration-500 ease-out cursor-pointer
                                    hover:rotate-1 hover:-rotate-y-1 hover:scale-105
                                    ${res.textColor} hover:border-[var(--card-color)]
                                  `}
                                  style={{ ['--card-color' as any]: `var(${res.borderColor.replace("border-", "")})` }}
                            >
                                <div className="card-header flex items-center gap-3 lg:gap-4">
                                    <div>{res.fillIcon}</div>
                                    <h5 className={`text-lg lg:text-xl xl:text-2xl font-semibold ${res.textColor}`}>
                                        {res.title}
                                    </h5>
                                </div>
                                <p className="text-sm lg:text-base 2xl:text-lg leading-6 lg:leading-7 2xl:leading-7">
                                    {res.text}
                                </p>
                            </div>

                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default HowToDelete