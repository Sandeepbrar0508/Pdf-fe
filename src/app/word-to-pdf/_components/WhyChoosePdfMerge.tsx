import React from 'react'
import { BiSupport } from "react-icons/bi";
import { AllInOneEditorFillIcon, GetSupportFillIcon, NoSetupFillIcon, NoSetupFillIcon1 } from '../../../../public/assets/icons/Icons'

const WhyChooseMerge = () => {
    const pdfList = [
        {
            title: 'Quick file processing',
            text: "Tired of juggling countless tools to manage your documents? ",
            fillIcon: <AllInOneEditorFillIcon className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            textColor: "text-[var(--danger)]",
            borderColor: "border-[var(--danger)]"
        },
        {
            title: 'No installation required',
            text: 'Works on any device—no installation required',
            fillIcon: <NoSetupFillIcon className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            textColor: "text-[var(--info)]",
            borderColor: "border-[var(--info)]"
        },
        {
            title: 'Regular updates',
            text: 'Need a hand? Our friendly team of experts is always here to help!',
            fillIcon: <GetSupportFillIcon className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            textColor: "text-[var(--purple)]",
            borderColor: "border-[var(--purple)]"
        }
        ,
        {
            title: '24/7 customer service',
            text: 'Reliable 24/7 support whenever you need it.',
            fillIcon: <BiSupport className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            textColor: "text-[var(--orange)]",
            borderColor: "border-[var(--orange)]"
        },
        {
            title: 'Easy to use online tool',
            text: 'Convert Word to PDF instantly with a simple upload.',
            fillIcon: <NoSetupFillIcon1 className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            textColor: "text-[var(--pink)]",
            borderColor: "border-[var(--pink)]"
        }
    ]
    return (
        <section className="how-to-eSign bottom-waves ">
            <div className="container space-y-6 sm:space-y-10 relative">
                <h2 data-aos="zoom-in" className="title text-[var(--primary)] text-center">Why Choose PDF Merge</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8 2xl:gap-y-12 2xl:gap-x-16">
                    {pdfList.map((res, index) => <div key={index} className={`
                            space-y-3 lg:space-y-4 sm:p-6 common-card bg-white 
                            shadow-[0px_0px_14px_0px_#0000001A] 
                            border-b-8 border-transparent 
                            transition-all duration-300 hover:translate-y-3 cursor-pointer
                            ${res.textColor}
                            hover:border-[var(--card-color)]
                        `}
                        style={{ ['--card-color' as any]: res.borderColor }}>
                        <div className="card-header flex items-center gap-3 lg:gap-4">
                            <div data-aos="zoom-in">{res.fillIcon}</div>
                            <h5 data-aos="zoom-in" className={`text-lg lg:text-xl xl:text-2xl font-semibold ${res.textColor}`}>{res.title}</h5>
                        </div>
                        <p data-aos="zoom-in" className="text-sm leading-6 lg:leading-7 2xl:leading-7 lg:text-base 2xl:text-lg">{res.text}</p>
                    </div>)}
                </div>
            </div>
        </section>
    )
}

export default WhyChooseMerge