import React from 'react'
type CommonBannerProps = {
    heading: string
    subHeading: string
    icon?: React.ReactNode
}
const CommonBanner = ({ heading, subHeading, icon }: CommonBannerProps) => {
    return (
        <section className='common-bg'>
            <div className="container">
                <div className="common-banner-content text-center space-y-3 flex flex-col items-center justify-center">
                    <span>{icon}</span>
                    <h2 className='title'>{heading}</h2>
                    <p className='subtitle'>{subHeading}</p>
                </div>
            </div>
        </section>
    )
}

export default CommonBanner