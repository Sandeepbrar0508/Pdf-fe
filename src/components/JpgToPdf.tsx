'use client';

import { useState } from 'react';
import { jsPDF } from 'jspdf';
import ChoooseFile from './ChoooseFile';
import Loader from "./common/pageLoader";
import { useSideChatContext } from '../context/SideChatContext';
import { useRouter } from 'next/navigation';
import { uploadAndOpenChat } from '../services/chatUploadHelper';
import ConvertPdfSteps from './ConvertPdfSteps';
import Image from "next/image";
import { ExportImages } from "../../public/assets/images/ExportImages";
import WhyChooseMerge from '@/app/jpg-to-pdf/WhyChooseMerge';
export default function JpgToPdf() {
    const [mounted] = useState(false);
    const router = useRouter();
    const { openChatWithDocument } = useSideChatContext();
    const [images, setImages] = useState<File[]>([]);
    const [isDownloading, setIsDownloading] = useState(false);
    // Create a function to handle multiple files processing for ChoooseFile
    const handleMultipleFilesSelect = async (files: File[]) => {
        // Create a mock event to reuse existing handleFileChange logic
        const mockEvent = {
            target: { files: files }
        } as unknown as React.ChangeEvent<HTMLInputElement>;

        await handleFileChange(mockEvent);
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files) {
            const jpgFiles = Array.from(files).filter((file) =>
                ['image/jpeg', 'image/jpg'].includes(file.type)
            );
            setImages(jpgFiles);
            // Open chat with first uploaded image
            if (jpgFiles.length > 0) {
                await uploadAndOpenChat(jpgFiles[0], `${jpgFiles.length} image(s) for PDF conversion`, openChatWithDocument);
            }
        }
    };

    const handleDownloadPdf = async () => {
        if (images.length === 0) return;
        setIsDownloading(true);
        const pdf = new jsPDF();
        try {
            for (let i = 0; i < images.length; i++) {
                const imgFile = images[i];
                const imgDataUrl = await readFileAsDataURL(imgFile);

                const img = new window.Image();
                img.src = imgDataUrl;

                await new Promise<void>((resolve) => {
                    img.onload = () => {
                        const imgWidth = pdf.internal.pageSize.getWidth();
                        const ratio = img.height / img.width;
                        const imgHeight = imgWidth * ratio;

                        if (i !== 0) pdf.addPage();
                        pdf.addImage(imgDataUrl, 'JPEG', 0, 0, imgWidth, imgHeight);
                        resolve();
                    };
                });
            }
            setIsDownloading(false);
            const baseName = images.length > 0
                ? images[0].name.replace(/\.[^/.]+$/, '')
                : 'converted';

            pdf.save(`${baseName}.pdf`);
        } catch (error) {
            console.error("Error generating PDF:", error);
        } finally {
            setIsDownloading(false);
        }
    };

    const readFileAsDataURL = (file: File): Promise<string> => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.readAsDataURL(file);
        });
    };
    return (
        <>
            <Loader
                isVisible={isDownloading}
                comment={isDownloading ? "Downloading PDF..." : ""}
            />
            <section className="upload-field common-bg" data-aos="zoom-in">
                <div className="container">
                    <div className="upload-pdf-container">
                        <div className="upload-pdf">
                            <ChoooseFile
                                desc='Easy, Pleasant and Productive PDF Edit'
                                title='JPG to PDF'
                                type='jpg-pdf'
                                multiple={true}
                                onMultipleFilesSelect={handleMultipleFilesSelect}
                            />
                        </div>
                        <p className='text-center mt-4'>Save each PDF page as PNG image within seconds.</p>
                        {images && <div className="mt-4 sm:max-w-md mx-auto space-y-3 text-center">
                            <div className="space-y-2 w-full">
                                {images.map((img, i) => (
                                    <span key={i} className="mt-2 text-sm text-gray-700">{img.name}</span>
                                ))}
                            </div>

                            <button
                                onClick={handleDownloadPdf}
                                className={`btn w-full btn-primary ${images.length > 0
                                    ? ""
                                    : "hidden hover:opacity-40 hover:bg-[var(--primary)] hover:border-[var(--primary)] cursor-not-allowed"
                                    }`}
                            >
                                Convert and Download PDF
                            </button>
                        </div>}
                    </div>
                </div>
            </section>
            <ConvertPdfSteps title='How to Convert JPG to PDF' bgColor='' image="/assets/images/Jpg-pdf.svg" />
            <section className="convert-pdf-documents unlock documents mt-0">
                <div className="container">
                    <div className="grid lg:grid-cols-[1fr_1fr] gap-8 items-center sm:max-w-[100%] mx-auto">
                        <div className="content-block">
                            <h2 className="title sm:leading-12 mb-2 sm:mb-4">
                                Unlock the text within an image
                            </h2>
                            <p className="subtitle mb-0 sm:mb-6 2xl:mb-7 leading-7 sm:leading-8">
                                When you convert a JPG into PDF, any text merged in the image will not be immediately editable in your PDF document. But don’t worry, we’ll dig up that text for you! Once you convert to PDF, use Optical Character Recognition (OCR) software to automatically recognize the text within your image, as well as the font used, so that you can edit your content. Where can you get this magical technology?
                            </p>
                        </div>
                        <div className="image-block">
                            <Image src={ExportImages.UnlockPdfImage} alt="error" className="img-fluid mx-auto lg:mx-0 lg:ms-auto h-auto w-[100%] lg:w-[100%] 2xl:w-[100%]" height={500} width={600} />
                        </div>
                    </div>
                </div>
            </section>
            <WhyChooseMerge />
            <section className="convert-pdf-documents bottom-waves">
                <div className="container">
                    <div className="grid lg:grid-cols-2 xl:grid-cols-[1fr_1.9fr] gap-8 items-center sm:max-w-[90%] mx-auto">
                        <div className="image-block order-2 lg:order-1">
                            <Image src={ExportImages.CleanPdf} alt="error" className="img-fluid me-auto" height={400} width={300} />
                        </div>
                        <div className="content-block order-1 lg:order-2">
                            <h2 className="title sm:leading-12 mb-2 sm:mb-4">
                                From Images to a Clean PDF
                            </h2>
                            <p className="subtitle mb-0 sm:mb-6 2xl:mb-7 leading-7 sm:leading-8">
                                Photos, scans, and graphics keep their resolution and appear on pages with sensible margins. Orientation looks natural, the reading flow is smooth, and large image sets remain organized for reviewers. Captions and handwritten notes stay clear so context is easy to follow in the compiled file.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
            {/* Why trust pdf section */}
            <section className="convert-pdf-section sm:py-[80px]">
                <div className="container">
                    {/* <div className="why-trust-pdf-banner"> */}
                    <div className="text-center relative mx-auto md:max-w-[70%] xl:max-w-[55%]">
                        <h2
                            {...(mounted ? { 'data-aos': "zoom-in" } : {})}
                            className="title mb-2 sm:mb-6"
                        >
                            <span className="text-[var(--blue)]">Convert PDFs</span> or any file now
                        </h2>
                        <p
                            {...(mounted ? { 'data-aos': "zoom-in" } : {})}
                            className="subtitle text-[var(--text-light)] leading-7 sm:leading-8"
                        >
                            Our software makes file conversions from PDFs to any files fast and simple.
                            Just upload a PDF or another document type to get started.
                        </p>
                        <button
                            {...(mounted ? { 'data-aos': "zoom-in" } : {})}
                            className="btn btn-danger px-10 mx-auto mt-4 sm:mt-7"
                            onClick={() => router.push('/')}
                        >
                            Let&apos;s Get Started
                        </button>
                    </div>
                    {/* </div> */}
                </div>
            </section>
        </>
    )
}
