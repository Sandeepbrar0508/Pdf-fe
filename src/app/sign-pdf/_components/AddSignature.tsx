import Image from 'next/image'
import React from 'react'
import { ExportImages } from '../../../../public/assets/images/ExportImages'

const AddSignature = () => {
    return (
        <section className="add-signature-section bg-[var(--primaryCard)] lg:mt-10">
            <div className="container">
                <div className="grid md:grid-cols-[1.8fr_2fr] gap-10 lg:gap-12 items-center">
                    <div data-aos="fade-left" className="image-block px-15 md:px-0 mx-auto">
                        <Image unoptimized src={ExportImages.AddSignatureImage} alt="error" className="img-fluid" height={350} width={350} />
                    </div>
                    <div className="content-block space-y-2 sm:space-y-3 2xl:space-y-5">
                        <h2 data-aos="zoom-in" className="title md:mb-4">
                            Add Your Electronic Signature From Any Device!
                        </h2>
                        <p data-aos="zoom-in" className='subtitle'>
                            Looking for a way to esign documents fast? Use our electronic signature solution to sign documents or send business contracts to others for them to esign. Simplify the signing process from anywhere on any device with our secure esignature tool. Use our secure ESign PDF online tool to simplify your workflows with one simple solution: PDF Merger
                        </p>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default AddSignature