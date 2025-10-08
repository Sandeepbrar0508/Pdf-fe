import React from 'react'
import { DueDateFillIcon, InviteSignFillIcon, PrepareFillIcon, ReviewFillIcon, SendFillIcon, UploadFillIcon } from '../../../../public/assets/icons/Icons'

const HowToeSign = () => {
    const pdfList = [
        {
            title: 'Upload',
            text: "Drop a PDF file into the dropzone above or click the 'Upload' button.",
            fillIcon: <UploadFillIcon className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            textColor: "text-[var(--danger)]"
        },
        {
            title: 'Invite to sign',
            text: 'Sign-in, select who needs to eSign the document then add signers & viewers.',
            fillIcon: <InviteSignFillIcon className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            textColor: "text-[var(--info)]"
        },
        {
            title: 'Add due date',
            text: 'Add a due date for the completion of the document.',
            fillIcon: <DueDateFillIcon className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            textColor: "text-[var(--purple)]"
        },
        {
            title: 'Prepare',
            text: 'Assign text, date and signature fields to multiple signers.',
            fillIcon: <PrepareFillIcon className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            textColor: "text-[var(--warning)]"
        },
        {
            title: 'Review',
            text: 'A summary of your PDF will be generated for you in seconds.',
            fillIcon: <ReviewFillIcon className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            textColor: "text-[var(--success)]"
        },
        {
            title: 'Send',
            text: 'The doc has now been sent for signing, view your dashboard to stay updated.',
            fillIcon: <SendFillIcon className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
            textColor: "text-[#E934DD]"
        }
    ]
    return (
        <section className="how-to-eSign relative">
            <div className="container space-y-4 sm:space-y-10">
                <h2 className="title text-[var(--primary)] text-center" data-aos="zoom-in">How to eSign a PDF</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 xl:gap-y-12 xl:gap-x-16">
                    {pdfList.map((res, index) => <div
                        key={index}
                        className={`space-y-3 lg:space-y-5 sm:p-6 common-card bg-white cursor-pointer 
  rounded-2xl shadow-[0px_0px_14px_0px_#0000001A] 
  !transition-all !duration-500 ease-in-out hover:-translate-y-2 hover:shadow-2xl`}
                        data-aos="flip-left"
                        data-aos-duration="1000"
                    >
                        <div className="card-header flex items-center gap-3 lg:gap-4">
                            <div>{res.fillIcon}</div>
                            <h5 className={`text-lg lg:text-xl xl:text-2xl font-semibold ${res.textColor}`}>
                                {res.title}
                            </h5>
                        </div>
                        <p className="text-sm leading-6 lg:leading-7 2xl:leading-7 lg:text-base 2xl:text-lg">
                            {res.text}
                        </p>
                    </div>

                    )}
                </div>
            </div>
        </section>
    )
}

export default HowToeSign