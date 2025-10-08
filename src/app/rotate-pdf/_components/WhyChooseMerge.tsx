import React from 'react'
import {AllInOneEditorFillIcon, GetSupportFillIcon, NoSetupFillIcon } from '../../../../public/assets/icons/Icons'

const WhyChooseMerge = () => {
    const pdfList = [
        {
            title: 'All-in-one PDF editor',
            text: "Tired of juggling countless tools to manage your documents? ",
            fillIcon: <AllInOneEditorFillIcon className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            textColor: "text-[var(--danger)]"
        },
        {
            title: 'No setup needed',
            text: 'Works on any device—no installation required',
            fillIcon: <NoSetupFillIcon className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            textColor: "text-[var(--info)]"
        },
        {
            title: 'Get immediate support',
            text: 'Need a hand? Our friendly team of experts is always here to help!',
            fillIcon: <GetSupportFillIcon className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            textColor: "text-[var(--purple)]"
        }
    ]
    return (
        <section className="how-to-eSign">
            <div className="container space-y-6 sm:space-y-10 relative">
                <h2 className="title text-[var(--primary)] text-center" data-aos="zoom-in">Why Choose PDF Merge</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8 xl:gap-y-12 xl:gap-x-16">
                    {pdfList.map((res, index) => <div key={index} className={`hover-card space-y-3 lg:space-y-4 sm:p-6 common-card bg-white shadow-[0px_0px_14px_0px_#0000001A]`}>
                        <div className="card-header flex items-center gap-3 lg:gap-4" data-aos="zoom-in">
                            <div>{res.fillIcon}</div>
                            <h5 className={`text-lg lg:text-xl xl:text-2xl font-semibold ${res.textColor}`}>{res.title}</h5>
                        </div>
                        <p data-aos="zoom-in" className="text-sm leading-6 lg:leading-7 2xl:leading-7 lg:text-base 2xl:text-lg">{res.text}</p>
                    </div>)}
                </div>
            </div>
        </section>
    )
}

export default WhyChooseMerge