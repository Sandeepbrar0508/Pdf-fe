import React from 'react'
import { FaShieldAlt, FaRocket, FaCog, FaCheckCircle } from 'react-icons/fa'

const WatermarkFeatures = () => {
    const features = [
        {
            icon: <FaCog className="text-3xl text-[var(--primary)]" />,
            title: "Smart Detection",
            description: "Automatically detects watermark type and applies the most effective removal method"
        },
        {
            icon: <FaRocket className="text-3xl text-[var(--primary)]" />,
            title: "Fast Processing",
            description: "Quick watermark removal with optimized algorithms for different watermark types"
        },
        {
            icon: <FaShieldAlt className="text-3xl text-[var(--primary)]" />,
            title: "Quality Preserved",
            description: "Maintains original document formatting, fonts, and image quality"
        },
        {
            icon: <FaCheckCircle className="text-3xl text-[var(--primary)]" />,
            title: "Multiple Types",
            description: "Removes text watermarks, image overlays, and layer-based watermarks"
        }
    ]

    return (
        <section className="py-16 bg-[#FAFCFF]">
            <div className="container">
                <div className="text-center mb-12">
                    <h2 className="title" data-aos="zoom-in">
                        Powerful Watermark Removal Features
                    </h2>
                    <p className="subtitle mt-4" data-aos="zoom-in">
                        Advanced technology for professional watermark removal
                    </p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {features.map((feature, index) => (
                        <div 
                            key={index} 
                            className="bg-white p-6 rounded-2xl shadow-sm text-center hover:shadow-[0px_10px_20px_0px_#2AA9FF33] cursor-pointer transition-shadow"
                            data-aos="fade-up"
                            data-aos-delay={index * 100}
                        >
                            <div className="flex justify-center mb-4">
                                {feature.icon}
                            </div>
                            <h3 className="text-lg font-semibold mb-3 text-[var(--primary)]">
                                {feature.title}
                            </h3>
                            <p className="text-sm leading-7">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default WatermarkFeatures