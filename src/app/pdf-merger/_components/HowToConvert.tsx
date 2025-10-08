import React from 'react'

const HowToConvert = () => {

    const listData = [
        {
            index: 1,
            title: "Upload",
            text: 'Select the Word, Excel, PowerPoint, PDF or other file you wish to convert.'
        },
        {
            index: 2,
            title: "Start Processing",
            text: 'Our free PDF creator will convert your document to PDF or from PDF in seconds.'
        },
        {
            index: 3,
            title: "Download",
            text: 'Your new document will be ready to download immediately. After the download is complete, any remaining files uploaded will be purged from our server.'
        },
    ]
    return (
        <section className='merger-convert-section'>
            <div className="container">
                <h2 className='title text-center mb-6 md:mb-15' data-aos="zoom-in">How to Convert Files to and from PDF Free</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 justify-between" data-aos="fade-up">
                    {listData.map((res) => <div key={res.index} className="how-to-card sm:p-4 xl:max-w-[400px] bg-white text-center">
                        <div className="h-10 w-10 sm:h-12 sm:w-12 mx-auto rounded-full bg-[var(--primary)] mb-4 text-white flex justify-center items-center font-semibold">
                            {res.index}
                        </div>
                        <h4 className='mb-2 text-lg md:text-xl font-semibold'>{res.title}</h4>
                        <p className='text-sm sm:text-base leading-6 text-[var(--text-light)] sm:leading-7'>{res.text}</p>
                    </div>)}
                </div>
            </div>
        </section>
    )
}

export default HowToConvert