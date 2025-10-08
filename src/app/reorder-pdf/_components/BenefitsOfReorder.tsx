import React from 'react'
import { StarFillIcon } from '../../../../public/assets/icons/Icons'

const BenefitsOfReorder = () => {
    const pdfList = [
        {
            title: 'Organizing presentation slides in the desired sequence',
            fillIcon: <StarFillIcon color='#F23B3E' className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
        },
        {
            title: 'Creating customized eBooks or manuals',
            fillIcon: <StarFillIcon color='#4AD6E5' className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
        },
        {
            title: 'Reordering scanned documents for better readability',
            fillIcon: <StarFillIcon color='#9161F7' className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
        }
    ]
    return (
        <section className="how-to-eSign relative">
            <div className="container space-y-4 sm:space-y-10">
                <h2 data-aos="zoom-in" className="title text-[var(--primary)] text-center">Benefits of our Reorder PDF</h2>
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-8 xl:gap-y-12 2xl:gap-x-16">
                    {pdfList.map((res, index) => <div key={index} className={`hover-card space-y-3 lg:space-y-5 sm:p-6 sm:!py-8 common-card bg-white shadow-[0px_0px_14px_0px_#0000001A]`}>
                        <div className="card-header flex gap-3 lg:gap-4">
                            <div data-aos="zoom-in">{res.fillIcon}</div>
                            <h5 data-aos="zoom-in" className={`text-base lg:text-xl 2xl:text-2xl font-medium sm:font-semibold`}>{res.title}</h5>
                        </div>
                    </div>)}
                </div>
            </div>
        </section>
    )
}

export default BenefitsOfReorder