import Image from 'next/image';
import React from 'react'
interface ConvertPdfStepsProps {
    bgColor: string;
    image: string;   // if it's a URL or base64 string
    title: string;
}
const ConvertPdfSteps = ({ bgColor, image, title }: ConvertPdfStepsProps) => {
    return (
        <section className={`${bgColor ? 'bg-[#FAFCFF]' : ''} md:mt-[40px] step-section overflow-hidden`}>
            <div className="container mx-auto px-4 lg:px-8">
                <div className="text-center sm:mb-16">
                    <h2 className="title mb-8">
                        {title ? title : 'Please add title prop here'}
                    </h2>
                </div>

                <div className="grid lg:grid-cols-[1fr_1.9fr] gap-6 relative">
                    {/* Steps indicator */}
                    <div className="flex items-center justify-center flex-wrap md:flex-nowrap mb-10 sm:mb-0">
                        {!image ? <>
                            {/* Large "3" */}
                            <span className="text-[12rem] sm:text-[20rem] font-bold leading-[10rem] sm:leading-[18rem] text-[var(--primary)]">
                                3
                            </span>
                            <div className="transform mt-10 -translate-y-1/2 -rotate-90">
                                <span className="text-3xl sm:text-5xl font-semibold text-[var(--text-light)] tracking-widest">
                                    STEPS
                                </span>
                            </div>
                        </>
                            :
                            <Image
                                src={image ? image : "/images/steps-decor.png"}
                                alt="Steps Decor"
                                width={400}
                                height={400}
                                className="w-72 lg:w-full h-auto img-fluid"
                            />}
                    </div>

                    {/* Steps Grid */}
                    <div className="space-y-2">
                        {/* Step 1 */}
                        <div className="flex flex-col md:flex-row items-center space-y-6 md:space-y-0 md:space-x-8 text-center sm:text-start sm:w-[80%] hover:w-full hover:bg-white hover:shadow-[0px_0px_40px_0px_#2AA9FF38] mx-auto lg:ms-auto py-5 sm:py-9 px-6 sm:px-12 rounded-3xl transition-all duration-400 cursor-pointer step-card min-h-[188px] border border-transparent hover:border-[#DAE9FF)]">
                            <div className="flex-shrink-0 w-15 h-15 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-sm">
                                <span className="text-2xl font-normal text-brand-gray">1</span>
                            </div>
                            <div className="flex-1 space-y-4">
                                <h3 className="text-xl md:text-2xl font-semibold text-[var(--primary)]">
                                    Upload Your File
                                </h3>
                                <p className="subHeading leading-7 sm:leading-8 text-[var(--text-light)]">
                                    Select the Upload your file button or easily drag and drop your files into <br className='hidden 2xl:inline' /> the section.
                                </p>
                            </div>
                        </div>

                        {/* Step 2 */}
                        {/* <div className="bg-white rounded-4xl p-8 md:p-12 shadow-[0px_0px_40px_0px_#2AA9FF38]"> */}
                        <div className="flex flex-col md:flex-row items-center space-y-6 md:space-y-0 md:space-x-8 text-center sm:text-start sm:w-[80%] hover:w-full hover:bg-white hover:shadow-[0px_0px_40px_0px_#2AA9FF38] mx-auto lg:ms-auto py-5 sm:py-9 px-6 sm:px-12 rounded-3xl transition-all duration-400 cursor-pointer step-card min-h-[188px] border border-transparent hover:border-[#DAE9FF)]">
                            <div className="flex-shrink-0 w-15 h-15 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-sm">
                                <span className="text-2xl font-normal text-brand-gray">2</span>
                            </div>
                            <div className="flex-1 space-y-4">
                                <h3 className="text-xl md:text-2xl font-semibold text-[var(--primary)]">
                                    Edit Your Design
                                </h3>
                                <p className="subHeading leading-7 sm:leading-8 text-[var(--text-light)]">
                                    Make some quick touch-ups on your image or file using our beginner-<br className='hidden 2xl:inline' />friendly editor.
                                </p>
                            </div>
                        </div>
                        {/* </div> */}

                        {/* Step 3 */}
                        <div className="flex flex-col md:flex-row items-center space-y-6 md:space-y-0 md:space-x-8 text-center sm:text-start sm:w-[80%] hover:w-full hover:bg-white hover:shadow-[0px_0px_40px_0px_#2AA9FF38] mx-auto lg:ms-auto py-5 sm:py-9 px-6 sm:px-12 rounded-3xl transition-all duration-400 cursor-pointer step-card min-h-[188px] border border-transparent hover:border-[#DAE9FF)]">
                            <div className="flex-shrink-0 w-15 h-15 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-sm">
                                <span className="text-2xl font-normal text-brand-gray">3</span>
                            </div>
                            <div className="flex-1 space-y-4">
                                <h3 className="text-xl md:text-2xl font-semibold text-[var(--primary)]">
                                    Download your PDF
                                </h3>
                                <p className="subHeading leading-7 sm:leading-8 text-[var(--text-light)]">
                                    Finally, convert your file by downloading it as a PDF.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default ConvertPdfSteps