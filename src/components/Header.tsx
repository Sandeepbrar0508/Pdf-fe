"use client";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useLogout } from "@/hooks/useLogout";
import "@/styles/header.css";
import {
    AddPage,
    DeletePdf,
    EditPdf,
    EmailIcon,
    FillSignPdf,
    HtmlToPdfIcon,
    InvoiceIcon,
    JpgToPdf,
    LoginIcon,
    MergePdf,
    // PdfToExcelIcon,
    PdfToJpgIcon,
    PdfToPNG,
    PdfToPptIcon,
    PdfToText,
    // PdfToWord,
    ReorderPdf,
    RotatePdf,
    SignupIcon,
    WordToPdfIcon,
    AddWatermark,
    RemovePdf,
    SummaryIcon,
    MindmapIcon,
    TalkToPdfIcon,
} from "../../public/assets/icons/Icons";
import { FaChevronDown, FaFileInvoice } from "react-icons/fa";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { IoClose, IoLogOut, IoMenu } from "react-icons/io5";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { ExportImages } from "../../public/assets/images/ExportImages";

export default function Header() {
    const pathname = usePathname();
    const { data: auth, isPending } = useAuth();
    const { mutate: logout, isPending: isLoggingOut } = useLogout();
    const router = useRouter();
    const [toggleMenu, setToggleMenu] = useState(false);
    const [toggleAIMenu, setToggleAIMenu] = useState(false);
    const [drawer, setDrawer] = useState(false);
    const menuRef = useRef<HTMLDivElement | null>(null);
    const aiMenuRef = useRef<HTMLDivElement | null>(null);
    // const drawerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;

            if (menuRef.current && !menuRef.current.contains(target)) {
                setToggleMenu(false);
            }

            if (aiMenuRef.current && !aiMenuRef.current.contains(target)) {
                setToggleAIMenu(false);
            }

            // if (drawerRef.current && !drawerRef.current.contains(target)) {
            //   setDrawer(false);
            // }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    // Helper: check if user is on an editor page
    const isEditorPage = typeof window !== 'undefined' && window.location.pathname.startsWith('/editor/');
    // Helper: check if user is on a sign-pdf page
    const isSignPdfPage = typeof window !== 'undefined' && window.location.pathname.startsWith('/sign-pdf/');

    // Helper: wrap navigation with confirm if editing
    const guardedNav = (navFn: () => void) => {
        if (isEditorPage || isSignPdfPage) {
            const confirmLeave = window.confirm('If you leave, your current content will be lost. Are you sure?');
            if (!confirmLeave) return;
        }
        navFn();
    };

    return (
        <>
            <header className="text-[#3B3B3B] bg-white py-2 sticky top-0 z-50">
                <div className="container">
                    <nav className="flex justify-between gap-7 items-center">
                        <button
                            className=""
                            onClick={() => guardedNav(() => router.push("/"))}
                        >
                            <Image alt="logo" src={ExportImages.logo} height={43} width={216} className="h-auto w-[120px] sm:w-[160px]" />
                        </button>
                        <button
                            onClick={() => setDrawer(!drawer)}
                            className="h-10 cursor-pointer w-11 flex xl:hidden items-center justify-center p-1 border bg-white text-[var(--primary)] rounded-md"
                        >
                            <IoMenu className="h-6 w-6" />
                        </button>
                        <div className="hidden xl:flex gap-7 w-full items-center">
                            <div className="flex justify-between items-center gap-5 2xl:gap-8">
                                <div className="bg-white shadow-md relative" ref={menuRef}>
                                    <button
                                        onClick={() => setToggleMenu(!toggleMenu)}
                                        className={`btn text-sm bg-[#3B3B3B12] text-[var(--primary)] rounded-md py-2 px-3 h-9 flex items-center gap-1 w-full justify-between ${[
                                            "/pdf-to-excel",
                                            "/pdf-to-ppt",
                                            "/pdf-to-word",
                                            "/jpg-to-pdf",
                                            "/pdf-to-jpg",
                                            "/word-to-pdf",
                                            "/pdf-to-png",
                                            "/html-to-pdf",
                                            "/pdf-to-txt",
                                            "/merge-pdf",
                                            "/split-pdf",
                                            "/remove-pages",
                                            "/extract-pages",
                                            "/organize-pdf",
                                            "/scan-to-pdf",
                                            "/powerpoint-to-pdf",
                                            "/excel-to-pdf",
                                            "/pdf-to-pdfa",
                                            "/rotate-pdf",
                                            "/add-page-numbers",
                                            "/add-watermark",
                                            "/remove-watermark",
                                            "/crop-pdf",
                                            "/edit-pdf"
                                        ].includes(pathname)
                                            ? ""
                                            : ""
                                            }`}
                                    >
                                        All Tools{" "}
                                        <FaChevronDown className={toggleMenu ? "rotate-180" : ""} />
                                    </button>

                                    {toggleMenu && (
                                        <div className="custom-dropdown absolute top-13 w-full bg-[#FFFFFF] shadow-[0px_0px_20px_0px_#2AA9FF4D] px-8 py-8 rounded-[20px] grid grid-cols-4 gap-x-10 gap-y-6 z-50 min-w-[991px] 2xl:min-w-[1240px] -left-[100%]">

                                            {/* ORGANIZE PDF */}
                                            <div>
                                                <h3 className="font-semibold text-[#8C8C8C] uppercase mb-5">Organize PDF</h3>
                                                <ul className="space-y-5">
                                                    <Link href="/pdf-merger" className="dropdown-menu" onClick={() => setToggleMenu(!toggleMenu)}>
                                                        <MergePdf size={40} color="#ffffff" />
                                                        Merge PDF
                                                    </Link>
                                                    <Link href="/sign-pdf" className="dropdown-menu" onClick={() => setToggleMenu(!toggleMenu)}>
                                                        <FillSignPdf size={40} color="#ffffff" />
                                                        Fill & Sign
                                                    </Link>
                                                    <Link href="/reorder-pdf" className="dropdown-menu" onClick={() => setToggleMenu(!toggleMenu)}>
                                                        <ReorderPdf size={40} color="#ffffff" />
                                                        Reorder PDF
                                                    </Link>
                                                    <Link href="/rotate-pdf" className="dropdown-menu" onClick={() => setToggleMenu(!toggleMenu)}>
                                                        <RotatePdf size={40} color="#ffffff" />
                                                        Rotate PDF
                                                    </Link>

                                                    {/* <Link href="/add-watermark" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                                        <AddWatermark size={32} color="transparent" /> Add Watermark
                                                    </Link>
                                                    <Link href="/remove-watermark" onClick={() => setToggleMenu(!toggleMenu)} className="dropdown-menu">
                                                        <RemovePdf size={32} color="transparent" /> Remove Watermark
                                                    </Link> */}
                                                    {/* <Link href="/" className="dropdown-menu" onClick={() => setToggleMenu(!toggleMenu)}>
                                                        <OrganizePdf size={40} color="transparent" />
                                                        Organize PDF
                                                    </Link>
                                                    <Link href="/" className="dropdown-menu" onClick={() => setToggleMenu(!toggleMenu)}>
                                                        <ScanPdf size={40} color="transparent" />
                                                        Scan to PDF
                                                    </Link> */}
                                                </ul>
                                            </div>

                                            {/* CONVERT TO PDF */}
                                            <div>
                                                <h3 className="font-semibold text-[#8C8C8C] uppercase mb-5">Convert to PDF</h3>
                                                <ul className="space-y-5">
                                                    <Link href="/jpg-to-pdf" className="dropdown-menu" onClick={() => setToggleMenu(!toggleMenu)}>
                                                        <JpgToPdf size={40} color="#ffffff" />
                                                        JPG to PDF
                                                    </Link>
                                                    <Link href="/word-to-pdf" className="dropdown-menu" onClick={() => setToggleMenu(!toggleMenu)}>
                                                        <WordToPdfIcon size={40} color="#ffffff" />
                                                        WORD to PDF
                                                    </Link>
                                                    {/* <Link href="/png-to-pdf" className="dropdown-menu" onClick={() => setToggleMenu(!toggleMenu)}>
                                                        <PngToPdf size={40} color="#ffffff" />
                                                        PNG to PDF
                                                    </Link> */}
                                                    {/* <Link href="/" className="dropdown-menu" onClick={() => setToggleMenu(!toggleMenu)}>
                                                        <ExcelToPdf size={40} color="#ffffff" />
                                                        Excel to PDF
                                                    </Link> */}
                                                    <Link href="/html-to-pdf" className="dropdown-menu" onClick={() => setToggleMenu(!toggleMenu)}>
                                                        <HtmlToPdfIcon size={40} color="#ffffff" />
                                                        HTML to PDF
                                                    </Link>


                                                </ul>
                                            </div>

                                            {/* CONVERT FROM PDF */}
                                            <div>
                                                <h3 className="font-semibold text-[#8C8C8C] uppercase mb-5">Convert from PDF</h3>
                                                <ul className="space-y-5">
                                                    <Link href="/pdf-to-jpg" className="dropdown-menu" onClick={() => setToggleMenu(!toggleMenu)}>
                                                        <PdfToJpgIcon size={40} color="#ffffff" />
                                                        PDF to JPG
                                                    </Link>
                                                    {/* <Link href="/pdf-to-word" className="dropdown-menu" onClick={() => setToggleMenu(!toggleMenu)}>
                                                        <PdfToWord size={40} color='#ffffff' />
                                                        PDF to Word
                                                    </Link> */}
                                                    <Link href="/pdf-to-png" className="dropdown-menu" onClick={() => setToggleMenu(!toggleMenu)}>
                                                        <PdfToPNG size={40} color='#ffffff' />
                                                        PDF to PNG
                                                    </Link>
                                                    {/* <Link href="/pdf-to-excel" className="dropdown-menu" onClick={() => setToggleMenu(!toggleMenu)}>
                                                        <PdfToExcelIcon size={40} color='#ffffff' />
                                                        PDF to Excel
                                                    </Link> */}
                                                    <Link href="/pdf-to-txt" className="dropdown-menu" onClick={() => setToggleMenu(!toggleMenu)}>
                                                        <PdfToText size={40} color="#ffffff" />
                                                        PDF to TEXT
                                                    </Link>
                                                    <Link href="/pdf-to-ppt" className="dropdown-menu" onClick={() => setToggleMenu(!toggleMenu)}>
                                                        <PdfToPptIcon size={40} color="#ffffff" />
                                                        PDF to Powerpoint
                                                    </Link>
                                                </ul>
                                            </div>

                                            {/* EDIT PDF */}
                                            <div>
                                                <h3 className="font-semibold text-[#8C8C8C] uppercase mb-5">Edit PDF</h3>
                                                <ul className="space-y-5">
                                                    <Link href="/editor" className="dropdown-menu" onClick={() => setToggleMenu(!toggleMenu)}>
                                                        <EditPdf size={40} color="#ffffff" />
                                                        Edit PDF
                                                    </Link>
                                                    <Link href="/delete-pages" className="dropdown-menu" onClick={() => setToggleMenu(!toggleMenu)}>
                                                        <DeletePdf size={40} color="#ffffff" />
                                                        Delete PDF
                                                    </Link>
                                                    <Link href="/add-pdf-pages" className="dropdown-menu" onClick={() => setToggleMenu(!toggleMenu)}>
                                                        <AddPage size={40} color="transparent" />
                                                        Insert Pages
                                                    </Link>
                                                    <Link href="/invoice-creator" className="dropdown-menu" onClick={() => setToggleMenu(!toggleMenu)}>
                                                        <FaFileInvoice className="px-3" size={40} color="#4710a0ff" />
                                                        Create Invoice
                                                    </Link>
                                                   
                                                </ul>
                                            </div>

                                        </div>
                                    )}
                                </div>

                                {/* AI Tools Dropdown */}
                                <div className="bg-white shadow-md relative" ref={aiMenuRef}>
                                    <button
                                        onClick={() => setToggleAIMenu(!toggleAIMenu)}
                                        className={`btn text-sm bg-[#3B3B3B12] text-[var(--primary)] rounded-md py-2 px-3 h-9 flex items-center gap-1 w-full justify-between ${[
                                            "/talk-to-pdf",
                                            "/summarize",
                                            "/mindmap",
                                            "/add-watermark",
                                            "/remove-watermark"
                                        ].includes(pathname)
                                            ? ""
                                            : ""
                                            }`}
                                    >
                                        AI Tools{" "}
                                        <FaChevronDown className={toggleAIMenu ? "rotate-180" : ""} />
                                    </button>

                                    {toggleAIMenu && (
                                        <div className="custom-dropdown absolute top-13 w-full bg-[#FFFFFF] shadow-[0px_0px_20px_0px_#2AA9FF4D] px-6 py-6 rounded-[20px] z-50 min-w-[280px] -left-[50%]">
                                            <ul className="space-y-4">

                                                <Link href="/talk-to-pdf" onClick={() => setToggleAIMenu(false)} className="dropdown-menu text-sm">
                                                    <TalkToPdfIcon size={32} color="transparent" />Talk to PDF
                                                </Link>

                                                <Link href="/summarize" onClick={() => setToggleAIMenu(false)} className="dropdown-menu text-sm">
                                                    <SummaryIcon size={32} color="transparent" />Summarize
                                                </Link>

                                                <Link href="/mindmap" onClick={() => setToggleAIMenu(false)} className="dropdown-menu text-sm">
                                                    <MindmapIcon size={32} color="transparent" /> Generate visual mind maps
                                                </Link>

                                                <Link href="/add-watermark" onClick={() => setToggleAIMenu(false)} className="dropdown-menu text-sm">
                                                    <AddWatermark size={32} color="transparent" /> Add Watermark
                                                </Link>
                                                <Link href="/remove-watermark" onClick={() => setToggleAIMenu(false)} className="dropdown-menu text-sm">
                                                    <RemovePdf size={32} color="transparent" /> Remove Watermark
                                                </Link>
                                                <Link href="/invoice-creator" className="dropdown-menu" onClick={() => setToggleAIMenu(false)}>
                                                    <div className="px-2">
                                                        <FaFileInvoice className="px-3" size={40} color="#4710a0ff" />
                                                    </div>
                                                    Create Invoice
                                                </Link>
                                            </ul>
                                        </div>
                                    )}
                                </div>

                                <button
                                    onClick={() => guardedNav(() => router.push("/pdf-merger"))}
                                    className={`cursor-pointer hover:text-[var(--warning)] font-medium transition-all duration-300 ${pathname === "/pdf-merger" ? "text-[var(--warning)] font-semibold" : ""
                                        }`}
                                >
                                    <span className="text-sm ">Merge</span>
                                </button>
                                <button
                                    onClick={() => guardedNav(() => router.push("/editor"))}
                                    className={`cursor-pointer hover:text-[var(--warning)] font-medium transition-all duration-300 ${pathname === "/editor" ? "text-[var(--warning)] font-semibold" : ""
                                        }`}
                                >
                                    <span className="text-sm ">Edit</span>
                                </button>
                                <button
                                    onClick={() => guardedNav(() => router.push("/sign-pdf"))}
                                    className={`cursor-pointer hover:text-[var(--warning)] font-medium transition-all duration-300 ${pathname === "/sign-pdf" ? "text-[var(--warning)] font-semibold" : ""
                                        }`}
                                >
                                    <span className="text-sm ">Fill & Sign</span>
                                </button>
                                <button
                                    onClick={() => guardedNav(() => router.push("/delete-pages"))}
                                    className={`cursor-pointer hover:text-[var(--warning)] font-medium transition-all duration-300 ${pathname === "/delete-pages" ? "text-[var(--warning)] font-semibold" : ""
                                        }`}
                                >
                                    <span className="text-sm ">Delete</span>
                                </button>
                                <button
                                    onClick={() => guardedNav(() => router.push("/reorder-pdf"))}
                                    className={`cursor-pointer hover:text-[var(--warning)] font-medium transition-all duration-300 ${pathname === "/reorder-pdf" ? "text-[var(--warning)] font-semibold" : ""
                                        }`}
                                >
                                    <span className="text-sm ">Reorder</span>
                                </button>
                                <button
                                    onClick={() => guardedNav(() => router.push("/rotate-pdf"))}
                                    className={`cursor-pointer hover:text-[var(--warning)] font-medium transition-all duration-300 ${pathname === "/rotate-pdf" ? "text-[var(--warning)] font-semibold" : ""
                                        }`}
                                >
                                    <span className="text-sm ">Rotate</span>
                                </button>
                                {/* <button
                                    onClick={() => router.push("/chat-sessions")}
                                    className="cursor-pointer hover:text-[var(--danger)] font-medium transition-all duration-300"
                                >
                                    <span className="text-sm ">Chat Sessions</span>
                                </button> */}
                            </div>
                            <nav className="flex items-center gap-2 sm:gap-4 ms-auto">
                                {isPending ? (
                                    <div className="flex animate-pulse space-x-4">
                                        <div className="flex-1 flex gap-2">
                                            <div className="h-9 w-[112px] rounded bg-[#dddddd]"></div>
                                            <div className="h-9 w-[112px] rounded bg-[#dddddd]"></div>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <button
                                            onClick={() => guardedNav(() => router.push("/purchase-plans"))}
                                            className="cursor-pointer hover:text-[var(--warning)] font-medium transition-all duration-300"
                                        >
                                            <span className="text-sm">Pricing</span>
                                        </button>
                                        {auth ? (
                                            <>
                                                <button
                                                    onClick={() => guardedNav(() => router.push("/profile"))}
                                                    className="transparent-btn bg-transparent hover:text-[var(--warning)] flex items-center space-x-2  transition-colors"
                                                >
                                                    <EmailIcon color="#3B3B3B" className="" />
                                                    <span className="text-sm max-w-[220px] truncate">{auth.user.name ?? auth.user.email}</span>
                                                </button>
                                                <button
                                                    onClick={() => logout()}
                                                    disabled={isLoggingOut}
                                                    className="btn border border-[var(--primary)] py-2 h-9 px-3 sm:px-4 rounded-md text-[var(--primary)] hover:translate-0.5"
                                                >
                                                    <IoLogOut />{" "}
                                                    {isLoggingOut ? "Logging out..." : "Logout"}
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button
                                                    onClick={() => guardedNav(() => router.push("/login"))}
                                                    className="btn bg-white hover:translate-0.5 text-[var(--primary)] border border-[var(--primary)] py-2 h-9 px-3 sm:px-4 rounded-md"
                                                >
                                                    <LoginIcon color="#1C3B6A" />{" "}
                                                    <span className="hidden sm:inline">Login</span>
                                                </button>
                                                <button
                                                    onClick={() => guardedNav(() => router.push("/signup"))}
                                                    className="btn px-3 h-9 sm:px-4 py-2 border border-[var(--warning)] text-[var(--warning)] rounded-md transition-colors hover:translate-0.5"
                                                >
                                                    <SignupIcon color="#F2A619" />{" "}
                                                    <span className="hidden sm:inline">Signup</span>
                                                </button>
                                            </>
                                        )}
                                    </>
                                )}
                            </nav>
                        </div>
                    </nav>
                </div>
            </header>

            {/* drawer */}
            <div
                className={`custom-drawer h-screen xl:hidden flex flex-col overflow-hidden transition-all duration-200 bg-white border border-[var(--border-color)] 
            shadow-[box-shadow:0px_4px_34px_0px_#0000001A] fixed z-50 ${drawer ? "w-full sm:w-md" : "w-0"
                    }`}
            >
                <div className="drawer-header px-4 py-2 border-b border-[var(--border-color)] shadow flex justify-between gap-4 items-center">
                    <Link href={'/'}>
                        <Image src={ExportImages.logo} alt="logo" height={30} width={120} />
                    </Link>
                    <button
                        onClick={() => setDrawer(!drawer)}
                        className="h-8 cursor-pointer w-8 rounded-full flex xl:hidden items-center justify-center p-1 bg-[#EFF6FF] text-[var(--primary)]"
                    >
                        <IoClose />
                    </button>
                </div>
                {drawer && (
                    <div className="drawer-body flex-1 flex flex-col p-4 overflow-auto">
                        <div className="flex flex-col gap-6 2xl:gap-8 flex-1">
                            <div className="custom-dropdown relative space-y-5" ref={menuRef}>
                                {/* organize pdf */}
                                <ul className="grid grid-cols-2 gap-3">
                                    <h3 className="font-medium text-sm text-[#8C8C8C] uppercase col-span-2">Organize PDF</h3>
                                    <li>
                                        <Link href="/pdf-merger" onClick={e => { guardedNav(() => { setDrawer(!drawer); router.push("/pdf-merger"); }); e.preventDefault(); }} className="dropdown-menu text-xs">
                                            <MergePdf size={32} color="transparent" /> Merge PDF
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/sign-pdf" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                            <FillSignPdf size={32} color="transparent" /> Fill / Sign
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/reorder-pdf" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                            <ReorderPdf size={32} color="transparent" /> Reorder PDF
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/rotate-pdf" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                            <RotatePdf size={30} color="transparent" /> Rotate PDF
                                        </Link>
                                    </li>
                                </ul>
                                {/* Convert from pdf */}
                                <ul className="grid grid-cols-2 gap-3">
                                    <h3 className="font-medium text-sm text-[#8C8C8C] uppercase col-span-2">Convert FROM pdf</h3>
                                    <li>
                                        <Link href="/pdf-to-jpg" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                            <PdfToJpgIcon size={32} color="transparent" /> PDF to JPG
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/pdf-to-png" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                            <PdfToPNG size={32} color="transparent" /> PDF to PNG
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/pdf-to-txt" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                            <PdfToText size={32} color="transparent" /> PDF to TEXT
                                        </Link>
                                    </li>
                                    {/* <li>
                                        <Link href="/pdf-to-word" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                            <PdfToWord size={32} color="transparent" /> PDF to WORD
                                        </Link>
                                    </li> */}
                                    {/* <li>
                                        <Link href="/pdf-to-excel" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                            <PdfToExcelIcon size={32} color="transparent" /> PDF to EXCEL
                                        </Link>
                                    </li> */}
                                    <li>
                                        <Link href="/pdf-to-ppt" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                            <PdfToPptIcon size={32} color="transparent" /> PDF to POWERPOINT
                                        </Link>
                                    </li>
                                </ul>
                                {/* Convert to pdf */}
                                <ul className="grid grid-cols-2 gap-3">
                                    <h3 className="font-medium text-sm text-[#8C8C8C] uppercase col-span-2">Convert to pdf</h3>
                                    <li>
                                        <Link href="/jpg-to-pdf" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                            <JpgToPdf size={32} color="transparent" /> JPG to PDF
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/word-to-pdf" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                            <WordToPdfIcon size={32} color="transparent" /> Word to PDF
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/html-to-pdf" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                            <HtmlToPdfIcon size={32} color="transparent" /> HTML to PDF
                                        </Link>
                                    </li>

                                </ul>

                                {/* Edit pdf */}
                                <ul className="grid grid-cols-2 gap-3">
                                    <h3 className="font-medium text-sm text-[#8C8C8C] uppercase col-span-2">Edit pdf</h3>
                                    <li>
                                        <Link href="/editor" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                            <EditPdf size={32} color="transparent" /> Edit PDF
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/delete-pages" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                            <DeletePdf size={32} color="transparent" /> Delete PDF
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/add-pdf-pages" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                            <AddPage size={32} color="transparent" /> Insert Pages
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/invoice-creator" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                            <InvoiceIcon size={32} color="transparent" /> Create Invoice
                                        </Link>
                                    </li>
                                </ul>
                                {/* Ai Tools */}
                                <ul className="grid grid-cols-2 gap-3">
                                    <h3 className="font-medium text-sm text-[#8C8C8C] uppercase col-span-2">Ai Tools</h3>
                                    <li className="col-span-2">
                                        <Link href="/talk-to-pdf" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                            <TalkToPdfIcon size={32} color="transparent" /> Talk to PDF
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/summarize" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                            <SummaryIcon size={32} color="transparent" /> Summarize
                                        </Link>
                                    </li>
                                    <li className="col-span-2">
                                        <Link href="/add-watermark" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                            <AddWatermark size={32} color="transparent" /> Add Watermark
                                        </Link>
                                    </li>
                                    <li className="col-span-2">
                                        <Link href="/remove-watermark" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                            <RemovePdf size={32} color="transparent" /> Remove Watermark
                                        </Link>
                                    </li>
                                    <li className="col-span-2">
                                        <Link href="/mindmap" onClick={() => setDrawer(!drawer)} className="dropdown-menu text-xs">
                                            <MindmapIcon size={32} color="transparent" />  Generate visual mind maps
                                        </Link>
                                    </li>
                                </ul>
                            </div>
                            <div className="menu-items flex flex-col gap-4">
                                {/* <h4 className="text-lg font-semibold">Menu Items</h4>
                                <button
                                    onClick={() => guardedNav(() => { router.push("/pdf-merger"); setDrawer(!drawer); })}
                                    className="cursor-pointer hover:text-[var(--warning)] font-medium transition-all duration-300 w-fit"
                                >
                                    <span className="text-sm ">Merge</span>
                                </button>
                                <button
                                    onClick={() => guardedNav(() => { router.push("/editor"); setDrawer(!drawer); })}
                                    className="cursor-pointer hover:text-[var(--warning)] font-medium transition-all duration-300 w-fit"
                                >
                                    <span className="text-sm ">Edit</span>
                                </button>
                                <button
                                    onClick={() => guardedNav(() => { router.push("/sign-pdf"); setDrawer(!drawer); })}
                                    className="cursor-pointer hover:text-[var(--warning)] font-medium transition-all duration-300 w-fit"
                                >
                                    <span className="text-sm ">Fill & Sign</span>
                                </button>
                                <button
                                    onClick={() => guardedNav(() => { router.push("/delete-pages"); setDrawer(!drawer); })}
                                    className="cursor-pointer hover:text-[var(--warning)] font-medium transition-all duration-300 w-fit"
                                >
                                    <span className="text-sm ">Delete Pdf Pages</span>
                                </button>
                                <button
                                    onClick={() => guardedNav(() => { router.push("/reorder-pdf"); setDrawer(!drawer); })}
                                    className="cursor-pointer hover:text-[var(--warning)] font-medium transition-all duration-300 w-fit"
                                >
                                    <span className="text-sm ">Reorder Pdf Pages</span>
                                </button>
                                <button
                                    onClick={() => guardedNav(() => { router.push("/rotate-pdf"); setDrawer(!drawer); })}
                                    className="cursor-pointer hover:text-[var(--warning)] font-medium transition-all duration-300 w-fit"
                                >
                                    <span className="text-sm ">Rotate Pdf Pages</span>
                                </button> */}
                                {isPending ? (
                                    <div className="text-gray-400">Loading...</div>
                                ) : (
                                    <>
                                        <button
                                            onClick={() => guardedNav(() => router.push("/purchase-plans"))}
                                            className="cursor-pointer hover:text-[var(--warning)] font-medium transition-all duration-300 w-fit"
                                        >
                                            <span className="text-sm">Pricing</span>
                                        </button>
                                        {auth ? (
                                            <div className="flex gap-3 flex-col">
                                                <button
                                                    onClick={() => guardedNav(() => { router.push("/profile"); setDrawer(!drawer); })}
                                                    className="transparent-btn bg-transparent flex items-center space-x-2  transition-colors"
                                                >
                                                    <span><EmailIcon /></span>
                                                    <span className="text-sm break-all">{auth.user.email}</span>
                                                </button>
                                                <button
                                                    onClick={() => logout()}
                                                    disabled={isLoggingOut}
                                                    className="btn btn-primary py-2 h-9 px-3 sm:px-4 rounded-md hover:border-white"
                                                >
                                                    {isLoggingOut ? "Logging out..." : "Logout"}
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => guardedNav(() => router.push("/login"))}
                                                    className="btn w-full btn-primary py-3 px-3 sm:px-4 rounded-md hover:border-white"
                                                >
                                                    <LoginIcon /> Login
                                                </button>
                                                <button
                                                    onClick={() => guardedNav(() => router.push("/signup"))}
                                                    className="btn px-3 sm:px-4 py-3 border border-[var(--primary)] text-[var(--primary)] rounded-md transition-colors hover:bg-[var(--warning)] hover:border-[var(--warning)] w-full"
                                                >
                                                    <SignupIcon color="#1C3B6A" />
                                                    Signup
                                                </button>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
