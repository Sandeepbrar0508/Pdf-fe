import React from 'react'
import { FaFont, FaPalette, FaCog, FaShieldAlt } from 'react-icons/fa'

const WatermarkFeatures = () => {
    const features = [
        {
            icon: <FaFont className="text-3xl text-[var(--primary)]" />,
            title: "Custom Text",
            description: "Add any text as watermark with full control over font size, position, and styling"
        },
        {
            icon: <FaPalette className="text-3xl text-[var(--primary)]" />,
            title: "Visual Customization",
            description: "Adjust opacity, rotation, color, and choose from various pattern layouts"
        },
        {
            icon: <FaCog className="text-3xl text-[var(--primary)]" />,
            title: "Flexible Positioning",
            description: "Use preset positions or custom coordinates for precise watermark placement"
        },
        {
            icon: <FaShieldAlt className="text-3xl text-[var(--primary)]" />,
            title: "Document Protection",
            description: "Protect your documents with copyright notices, draft stamps, or company branding"
        }
    ]

    return (
        <section className="common-bg">
            <div className="container">
                <div className="row justify-center">
                    <div className="col-lg-8">
                        <div className="section-title text-center mb-8">
                            <h2 className="title mb-2" data-aos="zoom-in">
                                Powerful Watermark Features
                            </h2>
                            <p className="subtitle" data-aos="zoom-in">
                                Create professional watermarks with complete control over appearance and placement
                            </p>
                        </div>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {features.map((feature, index) => (
                        <div 
                            key={index}
                            className="bg-white p-6 rounded-2xl shadow-sm cursor-pointer hover:shadow-[0px_0px_40px_0px_#2AA9FF38] transition-shadow duration-200"
                            data-aos="fade-up"
                            data-aos-delay={index * 100}
                        >
                            <div className="flex flex-col items-center text-center">
                                <div className="mb-4">
                                    {feature.icon}
                                </div>
                                <h3 className="text-lg font-semibold mb-2 text-gray-800">
                                    {feature.title}
                                </h3>
                                <p className="text-sm text-gray-600 leading-relaxed">
                                    {feature.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default WatermarkFeatures