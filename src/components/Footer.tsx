"use client"
import React from 'react'
import Link from 'next/link'
import logo from '../../public/assets/icons/logo.svg'
import {
    MergePdf,
    // PdfToWord,
    WordToPdfIcon,
    PdfToPNG,
    PdfToText,
    HtmlToPdfIcon,
    // EditPdf,
    DeletePdf,
    FillSignPdf,
    ReorderPdf,
    AddPage,
    RotatePdf,
    JpgToPdf,
    // PdfToExcelIcon,
    PdfToJpgIcon,
    PdfToPptIcon,
    EditPdf,
} from '../../public/assets/icons/Icons'
import Image from 'next/image'

const Footer = () => {
    return (
        <footer className='relative sm:pt-[20px] bg-gradient-to-r from-[#F8FBFF] via-[#FFF9F9] to-[#F8FBFF]'>
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 gap-y-10 py-12">
                    <div className="logo-part self-center">
                        <Link href="/">
                            <Image src={logo} alt="ConvertPDF" height={88} width={203} priority />
                            {/* <h2 className='text-[var(--primary)] text-4xl font-semibold'>PDF Merger</h2> */}
                        </Link>
                        <div className="text-sm mt-10">
                            ©Copyright 2025. All rights reserved
                        </div>
                    </div>
                    {/* Organize PDF Column */}
                    <div className='mx-auto lg:border-s lg:ps-14 border-[#E0E0E0] w-full'>
                        <h4 className="text-[#8C8C8C] font-medium mb-6 uppercase">Organize PDF</h4>
                        <ul className="space-y-4 sm:space-y-6">
                            <li>
                                <Link href="/pdf-merger" className="flex items-center text-[#3B3B3B] text-sm hover:text-[#1C3B6A] hover:font-medium">
                                    <MergePdf size={34} color='transparent' />
                                    <span>Merge PDF</span>
                                </Link>
                            </li>
                            <li>
                                <Link href="/sign-pdf" className="flex items-center text-[#3B3B3B] text-sm hover:text-[#1C3B6A] hover:font-medium">
                                    <FillSignPdf size={34} color='transparent' />
                                    <span>Fill / Sign</span>
                                </Link>
                            </li>
                            <li>
                                <Link href="/reorder-pdf" className="flex items-center text-[#3B3B3B] text-sm hover:text-[#1C3B6A] hover:font-medium">
                                    <ReorderPdf size={34} color='transparent' />
                                    <span>Reorder PDF</span>
                                </Link>
                            </li>
                            <li>
                                <Link href="/rotate-pdf" className="flex items-center text-[#3B3B3B] text-sm hover:text-[#1C3B6A] hover:font-medium">
                                    <RotatePdf size={34} color='transparent' />
                                    <span>Rotate PDF</span>
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Convert to PDF Column */}
                    <div className='md:mx-auto'>
                        <h4 className="text-[#8C8C8C] font-medium mb-6 uppercase">Convert to PDF</h4>
                        <ul className="space-y-4 sm:space-y-6">
                            <li>
                                <Link href="/jpg-to-pdf" className="flex items-center text-[#3B3B3B] text-sm hover:text-[#1C3B6A] hover:font-medium">
                                    <JpgToPdf size={34} color='transparent' />
                                    <span>JPG to PDF</span>
                                </Link>
                            </li>
                            <li>
                                <Link href="/word-to-pdf" className="flex items-center text-[#3B3B3B] text-sm hover:text-[#1C3B6A] hover:font-medium">
                                    <WordToPdfIcon size={34} color='transparent' />
                                    <span>WORD to PDF</span>
                                </Link>
                            </li>
                            {/* <li>
                                <Link href="/png-to-pdf" className="flex items-center text-[#3B3B3B] text-sm hover:text-[#1C3B6A] hover:font-medium">
                                    <PngToPdf size={34} color='transparent' />
                                    <span>PNG to PDF</span>
                                </Link>
                            </li> */}
                            {/* <li>
                                <Link href="/png-to-pdf" className="flex items-center text-[#3B3B3B] text-sm hover:text-[#1C3B6A] hover:font-medium">
                                    <ExcelToPdf size={34} color='transparent' />
                                    <span>EXCEL to PDF</span>
                                </Link>
                            </li> */}
                            <li>
                                <Link href="/html-to-pdf" className="flex items-center text-[#3B3B3B] text-sm hover:text-[#1C3B6A] hover:font-medium">
                                    <HtmlToPdfIcon size={34} color='transparent' />
                                    <span>HTML to PDF</span>
                                </Link>
                            </li>
                            
                        </ul>
                    </div>

                    {/* Convert from PDF Column */}
                    <div className='lg:mx-auto'>
                        <h4 className="text-[#8C8C8C] font-medium mb-6 uppercase">Convert from PDF</h4>
                        <ul className="space-y-4 sm:space-y-6">
                            <li>
                                <Link href="/pdf-to-jpg" className="flex items-center text-[#3B3B3B] text-sm hover:text-[#1C3B6A] hover:font-medium">
                                    <PdfToJpgIcon size={34} color='transparent' />
                                    <span>PDF to JPG</span>
                                </Link>
                            </li>
                            {/* <li>
                                <Link href="/pdf-to-word" className="flex items-center text-[#3B3B3B] text-sm hover:text-[#1C3B6A] hover:font-medium">
                                    <PdfToWord size={34} color='transparent' />
                                    <span>PDF to WORD</span>
                                </Link>
                            </li> */}
                            <li>
                                <Link href="/pdf-to-png" className="flex items-center text-[#3B3B3B] text-sm hover:text-[#1C3B6A] hover:font-medium">
                                    <PdfToPNG size={34} color='transparent' />
                                    <span>PDF to PNG</span>
                                </Link>
                            </li>
                            {/* <li>
                                <Link href="/pdf-to-excel" className="flex items-center text-[#3B3B3B] text-sm hover:text-[#1C3B6A] hover:font-medium">
                                    <PdfToExcelIcon size={34} color='transparent' />
                                    <span>PDF to EXCEL</span>
                                </Link>
                            </li> */}
                            <li>
                                <Link href="/pdf-to-txt" className="flex items-center text-[#3B3B3B] text-sm hover:text-[#1C3B6A] hover:font-medium">
                                    <PdfToText size={34} color='transparent' />
                                    <span>PDF to TEXT</span>
                                </Link>
                            </li>
                            <li>
                                <Link href="/pdf-to-ppt" className="flex items-center text-[#3B3B3B] text-sm hover:text-[#1C3B6A] hover:font-medium">
                                    <PdfToPptIcon size={34} color='transparent' />
                                    <span>PDF to Powerpoint</span>
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Edit PDF Column */}
                    <div className='xl:mx-auto'>
                        <h4 className="text-[#8C8C8C] font-medium mb-6 uppercase">Edit PDF</h4>
                        <ul className="space-y-4 sm:space-y-6">
                            <li>
                                <Link href="/editor" className="flex items-center text-[#3B3B3B] text-sm hover:text-[#1C3B6A] hover:font-medium">
                                    <EditPdf size={34} color='transparent' />
                                    <span>Edit PDF</span>
                                </Link>
                            </li>
                            <li>
                                <Link href="/delete-pages" className="flex items-center text-[#3B3B3B] text-sm hover:text-[#1C3B6A] hover:font-medium">
                                    <DeletePdf size={34} color='transparent' />
                                    <span>Delete PDF</span>
                                </Link>
                            </li>
                            <li>
                                <Link href="/add-pdf-pages" className="flex items-center text-[#3B3B3B] text-sm hover:text-[#1C3B6A] hover:font-medium">
                                    <AddPage size={34} color='transparent' />
                                    <span>Insert Pages</span>
                                </Link>
                            </li>
                              
                        </ul>
                    </div>
                </div>
            </div>
        </footer>
    )
}

export default Footer