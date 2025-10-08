import React from 'react'
import { StarFillIcon, StarFillIcon1, StarFillIcon2, StarFillIcon3 } from '../../../../public/assets/icons/Icons'

const BenefitConverter = () => {
    const pdfList = [
        {
            title: 'Easy to Use',
            text: "Our PDF tool has an intuitive interface that makes document management easy and satisfying. ",
            fillIcon: <StarFillIcon className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            textColor: "text-[var(--primary)]",
            borderColor: "border-[var(--primary)]"
        },
        {
            title: 'Secure and Private',
            text: 'We prioritize user privacy and data security. That why we employ industry-grade encryption to protect your files.',
            fillIcon: <StarFillIcon1 className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            textColor: "text-[var(--primary)]",
            borderColor: "border-[var(--primary)]"
        },
        {
            title: 'Fully Online Tool',
            text: 'PDF Merger works seamlessly across all operating systems, devices, and browsers, providing maximum flexibility for users.',
            fillIcon: <StarFillIcon2 className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            textColor: "text-[var(--primary)]",
            borderColor: "border-[var(--primary)]"
        }
        ,
        {
            title: 'Fast Conversion Speed',
            text: 'We have optimized our platform to transform PNG to PDF in record time. It takes literal seconds!',
            fillIcon: <StarFillIcon3 className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            textColor: "text-[var(--primary)]",
            borderColor: "border-[var(--primary)]"
        }
    ]
    return (
        <section className="how-to-eSign bottom-waves ">
            <div className="container space-y-6 sm:space-y-10 relative">
                <h2 data-aos="zoom-in" className="title text-[var(--primary)] text-center">Benefits of Using Our PNG to PDF Converter</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-2 gap-4 md:gap-8 2xl:gap-y-12 2xl:gap-x-16">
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

export default BenefitConverter