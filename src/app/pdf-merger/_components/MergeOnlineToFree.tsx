import Image from 'next/image'
import React from 'react'
import { ExportImages } from '../../../../public/assets/images/ExportImages'
import { ArrowRightFill, ChevronRightFill } from '../../../../public/assets/icons/Icons'

const MergeOnlineToFree = () => {
    const listData = [
        {
          list: 'Drag & drop your file into our free PDF Merger at the top of this page.'
        },
        {
          list: 'Add extra files if needed: PDFs, images, or other file types.'
        },
        {
          list: 'Rearrange and rotate the pages as necessary.'
        },
        {
          list: 'Hit ‘Finish’ to combine your files into a single PDF.'
        },
        {
          list: 'Download, save to Google Drive, or share your merged file—done!'
        }
      ]
    return (
        <section className="merge-online-section bg-[var(--primaryCard)] md:py-[80px]">
            <div className="container">
                <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-end">
                    <div className="image-block mx-auto md:mx-0 md:ms-auto" data-aos="zoom-in">
                        <Image unoptimized src={ExportImages.FreeOnline} alt="error" className="img-fluid" height={320} width={600} />
                    </div>
                    <div className="content-block space-y-2 me-auto sm:space-y-3 2xl:space-y-5">
                        <h2 className="title mb-6" data-aos="zoom-in">
                        How to Merge PDF Files Online for Free
                        </h2>
                        <ul className="space-y-4 lg:space-y-5">
                            {listData.map((res, index) => <li key={index} data-aos="zoom-in" className="flex items-center text-[var(--text-light)] text-sm sm:text-base gap-2">
                              <span><ChevronRightFill /></span>
                              {res.list}</li>)}
                        </ul>
                        <button
                          className="btn btn-danger md:px-12 gap-4 mt-8"
                          data-aos="zoom-in"
                          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        >
                          Merge PDF Files <ArrowRightFill color='#ffffff' />
                        </button>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default MergeOnlineToFree