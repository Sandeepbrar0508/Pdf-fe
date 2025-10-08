import React from 'react'
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

const EditYourPdfSvg = ({ className }: { className?: string }) => {
    const characters = [
        "A", "a", "Z", "z", "W", "w", " ", "A", "a", "Z", "z",
    ]; // aapke path ke letters ko manually divide karo
    const [displayCount, setDisplayCount] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setDisplayCount(prev => {
                if (prev < characters.length) return prev + 1;
                return 0; // reset after last character → infinite loop
            });
        }, 400);
        return () => clearInterval(interval);
    }, []);
    const rects = [
        { x: 282.688, y: 210.938, w: 284.729, h: 10.9063 },
        { x: 282.688, y: 277.672, w: 284.729, h: 10.9063 },
        { x: 282.688, y: 244.305, w: 284.729, h: 10.9063 },
        { x: 283, y: 311, w: 285, h: 11 },
        { x: 282.688, y: 374.672, w: 284.729, h: 10.9063 },
        { x: 282.688, y: 341.305, w: 284.729, h: 10.9063 },
        { x: 282.504, y: 408.305, w: 132.092, h: 10.6741 },
    ];
    return (
        <svg className={className} width="736" height="527" viewBox="0 0 736 527" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect opacity="0.1" x="107" width="629" height="527" rx="10" fill="#2AA9FF" />
            <path d="M213 81C213 75.4772 217.477 71 223 71H631C636.523 71 641 75.4772 641 81V446C641 451.523 636.523 456 631 456H223C217.477 456 213 451.523 213 446V81Z" fill="white" />
            {/* <rect opacity="0.1" x="282.688" y="210.938" width="284.729" height="10.9063" rx="5.45316" fill="#193852" />
            <rect opacity="0.1" x="282.688" y="277.672" width="284.729" height="10.9063" rx="5.45316" fill="#193852" />
            <rect opacity="0.1" x="282.688" y="244.305" width="284.729" height="10.9063" rx="5.45316" fill="#193852" />
            <rect opacity="0.1" x="283" y="311" width="285" height="11" rx="5.5" fill="#193852" />
            <rect opacity="0.1" x="282.688" y="374.672" width="284.729" height="10.9063" rx="5.45316" fill="#193852" />
            <rect opacity="0.1" x="282.688" y="341.305" width="284.729" height="10.9063" rx="5.45316" fill="#193852" />
            <rect opacity="0.1" x="282.504" y="408.305" width="132.092" height="10.6741" rx="5.33704" fill="#193852" /> */}
            <circle cx="340.189" cy="143.43" r="20.1093" fill="#2AA9FF" />
            {rects.map((r, i) => (
                <motion.rect
                    key={i}
                    x={r.x}
                    y={r.y}
                    width={r.w}
                    height={r.h}
                    rx={5}
                    fill="#193852"
                    opacity={0.1}
                    animate={{ opacity: [0.1, 0.2, 0.1] }}
                    transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: i * 0.2,
                    }}
                />
            ))}
            <g opacity="0.5">
                <path d="M559.519 181.993L493.502 115.977L493.502 181.993Z" fill="#2AA9FF" />
                <path d="M427.485 181.993L493.502 115.977L493.502 181.993Z" fill="#2AA9FF" />
            </g>
            <path d="M482.815 181.985L441.017 140.187L441.017 181.985Z" fill="#2AA9FF" />
            <path d="M399.22 181.985L441.018 140.187L441.018 181.985Z" fill="#2AA9FF" />

            {/* Animated crop selection box */}
            <motion.rect
                x="290"
                y="110"
                rx="0"
                ry="0"
                width="0"
                height="0"
                stroke="#dddddd"
                strokeWidth="1.5"
                strokeDasharray="6 6"
                fill="#2aa9ff73"
                animate={{ width: 280, height: 80 }}
                transition={{ duration: 2, delay: 1, ease: "easeInOut", repeat: Infinity }}
            />

            {/* Corner handles (animate with box) */}
            <motion.rect
                x="285"
                y="105"
                width="12"
                height="12"
                fill="#1C3B6A"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
            />
            <motion.rect
                x="285"
                y="180"
                width="12"
                height="12"
                fill="#1C3B6A"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
            />
            <motion.rect
                x="565"
                y="105"
                width="12"
                height="12"
                fill="#1C3B6A"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
            />
            <motion.rect
                x="565"
                y="180"
                width="12"
                height="12"
                fill="#1C3B6A"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
            />
            <path d="M633.514 86.1328C632.888 86.1328 632.467 86.194 632.249 86.2553V90.2622C632.508 90.3234 632.831 90.3404 633.276 90.3404C634.906 90.3404 635.909 89.5172 635.909 88.1261C635.909 86.8811 635.045 86.1328 633.514 86.1328ZM645.375 86.1736C644.695 86.1736 644.253 86.2349 643.991 86.2961V95.1738C644.253 95.235 644.674 95.235 645.055 95.235C647.834 95.2555 649.644 93.7248 649.644 90.4867C649.664 87.6635 648.015 86.1736 645.375 86.1736Z" fill="#F23030" />
           
            <path d="M653.014 43H625.803C623.999 43 622.268 43.7167 620.993 44.9925C619.717 46.2683 619 47.9986 619 49.8029V108.522C619 110.326 619.717 112.057 620.993 113.333C622.268 114.609 623.999 115.325 625.803 115.325H666.62C668.424 115.325 670.154 114.609 671.43 113.333C672.706 112.057 673.423 110.326 673.423 108.522V63.4086L653.014 43ZM637.701 91.2663C636.65 92.2528 635.099 92.695 633.293 92.695C632.943 92.6987 632.593 92.6783 632.245 92.6337V97.4842H629.204V84.0961C630.577 83.8914 631.963 83.7982 633.351 83.8172C635.245 83.8172 636.592 84.1778 637.5 84.9023C638.364 85.5894 638.949 86.7152 638.949 88.0418C638.946 89.3751 638.504 90.501 637.701 91.2663ZM650.65 95.8753C649.222 97.0624 647.048 97.627 644.392 97.627C642.8 97.627 641.674 97.525 640.909 97.4229V84.0995C642.281 83.8992 643.668 83.8046 645.055 83.8172C647.63 83.8172 649.303 84.2798 650.61 85.2662C652.021 86.3139 652.905 87.984 652.905 90.382C652.905 92.9773 651.956 94.7698 650.65 95.8753ZM663.219 86.4363H658.008V89.535H662.878V92.0317H658.008V97.4876H654.926V83.9192H663.219V86.4363ZM653.014 66.81H649.613V49.8029L666.62 66.81H653.014Z" fill="#F23030" />
            <rect x="32.9971" y="313.977" width="218.819" height="57.3731" rx="5" fill="#F4FBFF" />
            <rect
                x="0.753029"
                y="0.74715"
                width="214.156"
                height="52.8008"
                rx="2.25"
                transform="matrix(0.999993 -0.00379198 0.00404562 0.999992 34.2646 316.206)"
                stroke="#D4D4D4"
                strokeWidth="1.5"
                strokeDasharray="4 4"
            />
            {/* Box corners */}
            <rect x="30.3281" y="312.68" width="10.6741" height="10.6741" transform="rotate(-0.224414 30.3281 312.68)" fill="#1C3B6A" />
            <rect x="30.3281" y="362.047" width="10.6741" height="10.6741" transform="rotate(-0.224414 30.3281 362.047)" fill="#1C3B6A" />
            <rect x="243.81" y="312.68" width="10.6741" height="10.6741" transform="rotate(-0.224414 243.81 312.68)" fill="#1C3B6A" />
            <rect x="243.81" y="362.047" width="10.6741" height="10.6741" transform="rotate(-0.224414 243.81 362.047)" fill="#1C3B6A" />

            {/* Typewriter animation inside the inner box */}
            <motion.g transition={{ duration: 0.4, repeat: Infinity }}>
                {characters.slice(0, displayCount).map((char, idx) => (
                    <text
                        key={idx}
                        x={35 + idx * 16}
                        y={350}
                        fill="#1C3B6A"
                        fontSize="16"
                        fontFamily="monospace"
                        className="font-medium text-2xl "
                    >
                        {char}
                    </text>
                ))}

                {/* Cursor */}
                <motion.rect
                    x={35 + displayCount * 16} // follow the last character
                    y={332} // align with text
                    width={2}
                    height={20}
                    fill="#1C3B6A"
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                />
            </motion.g>
            <g filter="url(#filter2_d_982_297)">
                <path d="M20 258C20 249.716 26.7157 243 35 243H54C62.2843 243 69 249.716 69 258V277C69 285.284 62.2843 292 54 292H35C26.7157 292 20 285.284 20 277V258Z" fill="white" />
            </g>
            <path d="M54.304 258.676V262.596C54.304 262.856 54.2007 263.106 54.0169 263.289C53.833 263.473 53.5837 263.576 53.3238 263.576C53.0638 263.576 52.8145 263.473 52.6307 263.289C52.4468 263.106 52.3436 262.856 52.3436 262.596V259.656H45.4823V275.339H48.4228C48.6828 275.339 48.9321 275.442 49.1159 275.626C49.2997 275.81 49.403 276.059 49.403 276.319C49.403 276.579 49.2997 276.828 49.1159 277.012C48.9321 277.196 48.6828 277.299 48.4228 277.299H40.5813C40.3214 277.299 40.072 277.196 39.8882 277.012C39.7044 276.828 39.6011 276.579 39.6011 276.319C39.6011 276.059 39.7044 275.81 39.8882 275.626C40.072 275.442 40.3214 275.339 40.5813 275.339H43.5219V259.656H36.6606V262.596C36.6606 262.856 36.5573 263.106 36.3735 263.289C36.1897 263.473 35.9403 263.576 35.6804 263.576C35.4204 263.576 35.1711 263.473 34.9873 263.289C34.8035 263.106 34.7002 262.856 34.7002 262.596V258.676C34.7002 258.416 34.8035 258.166 34.9873 257.982C35.1711 257.799 35.4204 257.695 35.6804 257.695H53.3238C53.5837 257.695 53.833 257.799 54.0169 257.982C54.2007 258.166 54.304 258.416 54.304 258.676Z" fill="#E5252A" />
            <g filter="url(#filter3_d_982_297)">
                <path d="M138.103 258C138.103 249.716 144.818 243 153.103 243H172.103C180.387 243 187.103 249.716 187.103 258V277C187.103 285.284 180.387 292 172.103 292H153.103C144.818 292 138.103 285.284 138.103 277V258Z" fill="white" />
            </g>
            <path d="M158.172 258.594C158.094 258.428 157.97 258.288 157.815 258.19C157.66 258.091 157.481 258.039 157.297 258.039C157.114 258.039 156.934 258.091 156.779 258.19C156.625 258.288 156.501 258.428 156.423 258.594L148.693 275.019C148.639 275.134 148.609 275.258 148.603 275.385C148.597 275.512 148.616 275.639 148.659 275.758C148.746 275.999 148.925 276.196 149.157 276.305C149.389 276.414 149.654 276.426 149.895 276.34C150.136 276.253 150.333 276.074 150.442 275.842L152.454 271.566H162.14L164.152 275.842C164.206 275.957 164.282 276.06 164.376 276.145C164.47 276.231 164.58 276.297 164.699 276.34C164.819 276.383 164.945 276.402 165.072 276.396C165.199 276.39 165.323 276.359 165.438 276.305C165.553 276.251 165.656 276.175 165.741 276.081C165.827 275.987 165.893 275.877 165.936 275.758C165.979 275.639 165.998 275.512 165.992 275.385C165.986 275.258 165.955 275.134 165.901 275.019L158.172 258.594ZM153.364 269.634L157.297 261.275L161.231 269.634H153.364ZM171.79 263.837C170.249 263.837 169.045 264.256 168.212 265.083C168.037 265.265 167.941 265.508 167.943 265.76C167.945 266.012 168.045 266.253 168.223 266.432C168.4 266.611 168.64 266.714 168.892 266.718C169.144 266.723 169.388 266.628 169.571 266.455C170.03 266 170.779 265.769 171.79 265.769C173.388 265.769 174.689 266.856 174.689 268.185V268.574C173.831 268 172.822 267.696 171.79 267.702C169.126 267.702 166.959 269.652 166.959 272.05C166.959 274.447 169.126 276.397 171.79 276.397C172.822 276.402 173.832 276.097 174.689 275.522C174.701 275.778 174.814 276.019 175.004 276.192C175.193 276.364 175.444 276.455 175.7 276.443C175.956 276.431 176.197 276.317 176.37 276.128C176.543 275.938 176.633 275.687 176.621 275.431V268.185C176.621 265.787 174.454 263.837 171.79 263.837ZM171.79 274.465C170.192 274.465 168.891 273.378 168.891 272.05C168.891 270.721 170.192 269.634 171.79 269.634C173.388 269.634 174.689 270.721 174.689 272.05C174.689 273.378 173.388 274.465 171.79 274.465Z" fill="#3880F2" />
            <g filter="url(#filter4_d_982_297)">
                <path d="M79.0518 258C79.0518 249.716 85.7675 243 94.0518 243H113.052C121.336 243 128.052 249.716 128.052 258V277C128.052 285.284 121.336 292 113.052 292H94.0518C85.7675 292 79.0518 285.284 79.0518 277V258Z" fill="white" />
            </g>
            <path d="M91.0068 259.662C91.0068 259.385 91.117 259.119 91.313 258.923C91.509 258.727 91.7749 258.617 92.0521 258.617H115.048C115.325 258.617 115.591 258.727 115.787 258.923C115.983 259.119 116.093 259.385 116.093 259.662C116.093 259.94 115.983 260.206 115.787 260.402C115.591 260.598 115.325 260.708 115.048 260.708H92.0521C91.7749 260.708 91.509 260.598 91.313 260.402C91.117 260.206 91.0068 259.94 91.0068 259.662ZM92.0521 265.934H108.776C109.054 265.934 109.319 265.824 109.515 265.628C109.711 265.432 109.822 265.166 109.822 264.889C109.822 264.612 109.711 264.346 109.515 264.15C109.319 263.954 109.054 263.844 108.776 263.844H92.0521C91.7749 263.844 91.509 263.954 91.313 264.15C91.117 264.346 91.0068 264.612 91.0068 264.889C91.0068 265.166 91.117 265.432 91.313 265.628C91.509 265.824 91.7749 265.934 92.0521 265.934ZM115.048 269.07H92.0521C91.7749 269.07 91.509 269.18 91.313 269.376C91.117 269.572 91.0068 269.838 91.0068 270.115C91.0068 270.392 91.117 270.658 91.313 270.854C91.509 271.05 91.7749 271.16 92.0521 271.16H115.048C115.325 271.16 115.591 271.05 115.787 270.854C115.983 270.658 116.093 270.392 116.093 270.115C116.093 269.838 115.983 269.572 115.787 269.376C115.591 269.18 115.325 269.07 115.048 269.07ZM108.776 274.296H92.0521C91.7749 274.296 91.509 274.406 91.313 274.602C91.117 274.798 91.0068 275.064 91.0068 275.341C91.0068 275.619 91.117 275.885 91.313 276.081C91.509 276.277 91.7749 276.387 92.0521 276.387H108.776C109.054 276.387 109.319 276.277 109.515 276.081C109.711 275.885 109.822 275.619 109.822 275.341C109.822 275.064 109.711 274.798 109.515 274.602C109.319 274.406 109.054 274.296 108.776 274.296Z" fill="#E79A0B" />
            <defs>
                <filter id="filter0_d_982_297" x="546.607" y="174.605" width="50.3345" height="54.1016" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                    <feFlood floodOpacity="0" result="BackgroundImageFix" />
                    <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                    <feOffset dy="7" />
                    <feGaussianBlur stdDeviation="7.5" />
                    <feComposite in2="hardAlpha" operator="out" />
                    <feColorMatrix type="matrix" values="0 0 0 0 0.346154 0 0 0 0 0.346154 0 0 0 0 0.346154 0 0 0 0.5 0" />
                    <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_982_297" />
                    <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_982_297" result="shape" />
                </filter>
                <filter id="filter1_d_982_297" x="562" y="5" width="168" height="168" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                    <feFlood floodOpacity="0" result="BackgroundImageFix" />
                    <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                    <feOffset dy="10" />
                    <feGaussianBlur stdDeviation="10" />
                    <feComposite in2="hardAlpha" operator="out" />
                    <feColorMatrix type="matrix" values="0 0 0 0 0.164706 0 0 0 0 0.662745 0 0 0 0 1 0 0 0 0.2 0" />
                    <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_982_297" />
                    <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_982_297" result="shape" />
                </filter>
                <filter id="filter2_d_982_297" x="0" y="233" width="89" height="89" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                    <feFlood floodOpacity="0" result="BackgroundImageFix" />
                    <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                    <feOffset dy="10" />
                    <feGaussianBlur stdDeviation="10" />
                    <feComposite in2="hardAlpha" operator="out" />
                    <feColorMatrix type="matrix" values="0 0 0 0 0.164706 0 0 0 0 0.662745 0 0 0 0 1 0 0 0 0.2 0" />
                    <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_982_297" />
                    <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_982_297" result="shape" />
                </filter>
                <filter id="filter3_d_982_297" x="118.103" y="233" width="89" height="89" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                    <feFlood floodOpacity="0" result="BackgroundImageFix" />
                    <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                    <feOffset dy="10" />
                    <feGaussianBlur stdDeviation="10" />
                    <feComposite in2="hardAlpha" operator="out" />
                    <feColorMatrix type="matrix" values="0 0 0 0 0.164706 0 0 0 0 0.662745 0 0 0 0 1 0 0 0 0.2 0" />
                    <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_982_297" />
                    <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_982_297" result="shape" />
                </filter>
                <filter id="filter4_d_982_297" x="59.0518" y="233" width="89" height="89" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                    <feFlood floodOpacity="0" result="BackgroundImageFix" />
                    <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                    <feOffset dy="10" />
                    <feGaussianBlur stdDeviation="10" />
                    <feComposite in2="hardAlpha" operator="out" />
                    <feColorMatrix type="matrix" values="0 0 0 0 0.164706 0 0 0 0 0.662745 0 0 0 0 1 0 0 0 0.2 0" />
                    <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_982_297" />
                    <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_982_297" result="shape" />
                </filter>
            </defs>
        </svg>

    )
}

export default EditYourPdfSvg