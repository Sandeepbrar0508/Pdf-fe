"use client";
import React, { useState, useCallback, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useSubscriptionStatus } from "@/hooks/useSubscritionStatus";
import { useRouter, useSearchParams } from 'next/navigation';
import { mergeFiles } from "@/api/mergeApi";
import axios from "axios";
import { FaChevronRight, FaChevronDown } from "react-icons/fa";
import { ArrowRightFill, ChevronRightFill, DeleteDocsIcon, DeleteFillIcon, DeletePdf, DownloadFillIcon, EditFillIcon, EditInfoFillIcon, EditPdf, FillSignIcon, FillSignPdf, MergeDocsIcon, MergeFillIcon, MergePdf, PdfToExcel, PdfToExcelIcon, PdfToJPG, PdfToJpgIcon, PdfToPNG, PdfToText, PdfToWord, PenDocsIcon, ReorderPdf, UploadFillIcon, VirgoDocsIcon, RotatePdf, PdfToPowerpoint } from "../../../public/assets/icons/Icons";
import Image from "next/image";
import { ExportImages } from "../../../public/assets/images/ExportImages";
import Link from "next/link";
import LetsTalkSvg from "../../../public/assets/icons/LetsTalkSvg";
import EditYourPdfSvg from "../../../public/assets/icons/EditYourPdfSvg";
import ConvertPdfSteps from "../ConvertPdfSteps";

function HomePage() {
  const { data: auth, refetch } = useAuth();
  const [files, setFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isMerging, setIsMerging] = useState(false);
  const [pdfError, setPdfError] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [numPages, setNumPages] = useState(null);
  const [scale, setScale] = useState(1.0);
  const [isPurchaseButton, setIsPurchaseButton] = useState(false);
  const [mounted, setMounted] = useState(false);
  const userId = auth?.user?.id;
  const token = auth?.token;
  const searchParams = useSearchParams();
  const success = searchParams.get("success") === "true";
  const router = useRouter();
  const { data: subscriptionData, refetch: fetchSubscriptionData } =
    useSubscriptionStatus(userId, token);

  // Fix hydration issues
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (success && auth) {
      fetchSubscriptionData();
    }
  }, [success, auth, fetchSubscriptionData]);

  useEffect(() => {
    if (subscriptionData?.subscription?.status === "active") {
      const updatedAuth = {
        ...auth,
        user: {
          ...auth.user,
          subscription: subscriptionData?.subscription,
        },
      };
      localStorage.setItem('auth', JSON.stringify(updatedAuth));
      refetch()
    }
    else{
      if(auth){
       const updatedAuth = {
        ...auth,
        user: {
          ...auth?.user,
          subscription: null,
        },
      };
      localStorage.setItem('auth', JSON.stringify(updatedAuth));
      refetch()
    }
    }
  }, [subscriptionData]);

  const showMessage = useCallback((text, type = "info") => {
    setMessage({ text, type });
    if (!isPurchaseButton)
      setTimeout(() => setMessage({ text: "", type: "" }), 8000);
  }, []);

  const handleFiles = useCallback(
    (newFiles) => {
      const validFiles = Array.from(newFiles).filter((file) =>
        [
          ".pdf",
          ".doc",
          ".docx",
          ".rtf",
          ".txt",
          ".ppt",
          ".pptx",
          ".xls",
          ".xlsx",
          ".jpg",
          ".jpeg",
          ".png",
        ].includes(file.name.toLowerCase().slice(file.name.lastIndexOf(".")))
      );

      if (validFiles.length === 0) {
        showMessage(
          "No valid files selected. Please use supported file types.",
          "error"
        );
        return;
      }

      // if (validFiles.length > 3) {
      //     showMessage('Only 3 files can be merged at a time. Please purchase a subscription plan for extra files.', 'error');
      //     setIsPurchaseButton(true);
      //     return;
      // }

      setIsPurchaseButton(false);

      setFiles(validFiles);
      showMessage(`${validFiles.length} file(s) selected`, "success");
      setPdfError(null);
    },
    [showMessage]
  );

  const handleMerge = useCallback(async () => {
    if (files.length === 0) {
      showMessage("Please select at least one file.", "error");
      return;
    }

    setIsMerging(true);
    showMessage("Merging files...", "info");

    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("files", file));
      const token = auth?.token;
      const response = await mergeFiles(formData, token);
      const url = URL.createObjectURL(response);
      setPreviewUrl(url);
      setIsPreviewOpen(true);
      setPageNumber(1);
      showMessage("Files merged successfully!", "success");
    } catch (error) {

      let errorMessage = "Something went wrong while merging files";

      if (axios.isAxiosError(error)) {
        const response = error.response;

        if (response?.data instanceof Blob && response.data.type === "application/json") {
          try {
            const text = await response.data.text();
            const json = JSON.parse(text);

            if (json.error) {
              errorMessage = json.error;
            } else if (json.message) {
              errorMessage = json.message;
            } else {
              errorMessage = text;
            }
          } catch (e) {
            console.error("Failed to parse error blob", e);
          }
        } else if (typeof response?.data === "string") {
          errorMessage = response.data;
        }
      } else if (error?.message) {
        errorMessage = error.message;
      }

      setPdfError(errorMessage);
      showMessage(`Failed to merge files: ${errorMessage}`, "error");
    } finally {
      setIsMerging(false);
    }
  }, [files, showMessage]);

  const handleDownload = useCallback(() => {
    if (previewUrl) {
      const link = document.createElement("a");
      link.href = previewUrl;
      link.download = `merged-${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showMessage("Download started!", "success");
    }
  }, [previewUrl, showMessage]);

  const clearFiles = useCallback(() => {
    setFiles([]);
    showMessage("Files cleared", "info");
    setPdfError(null);
  }, [showMessage]);

  const removeFile = useCallback(
    (index) => {
      setFiles((prev) => prev.filter((_, i) => i !== index));
      showMessage("File removed", "info");
    },
    [showMessage]
  );

  useEffect(() => {
    // Reset preview state when files change
    if (files.length > 3 && subscriptionData?.subscription?.status !== "active") {
      showMessage(
        "Only 3 files will be merged, Purchase a subscription for more than 3 files merge",
        "info"
      );
    }
  }, [files]);

  // Clean up preview URL
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);


  const pupularList = [
    {
      title: 'PDF Editor',
      text: 'Edit PDF files for free. Fill & sign PDF. Add text, links, images and shapes. Edit existing PDF text. Annotate PDF',
      fillIcon: <EditFillIcon />,
      cardIcon: <PenDocsIcon />,
      cardBg: 'bg-[var(--infoCard)]',
      link: "/editor"
    },
    {
      title: 'Delete Pages',
      text: 'Remove pages from a PDF document',
      fillIcon: <DeleteFillIcon />,
      cardIcon: <DeleteDocsIcon />,
      cardBg: 'bg-[var(--successCard)]',
      link: "/delete-pages"
    },
    {
      title: 'Merge',
      text: 'Combine multiple PDFs and images into one',
      fillIcon: <MergeFillIcon />,
      cardIcon: <MergeDocsIcon />,
      cardBg: 'bg-[var(--dangerCard)]',
      link: "/pdf-merger"
    },
    {
      title: 'Fill & Sign',
      text: 'Add signature to PDF. Fill out PDF forms',
      fillIcon: <FillSignIcon />,
      cardIcon: <VirgoDocsIcon />,
      cardBg: 'bg-[var(--warningCard)]',
      link: "/sign-pdf"
    }
  ]

  const pdfList = [
    {
      title: 'Upload Your File',
      text: 'Select the “Upload your file” button or easily drag and drop your files into the section.',
      fillIcon: <UploadFillIcon className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
      textColor: "text-[var(--danger)]"
    },
    {
      title: 'Edit Your Design',
      text: 'Make some quick touch-ups on your image or file using our beginner-friendly editor.',
      fillIcon: <EditInfoFillIcon className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
      textColor: "text-[var(--info)]"
    },
    {
      title: 'Download your PDF',
      text: 'Finally, convert your file by downloading it as a PDF.',
      fillIcon: <DownloadFillIcon className="h-[40px] w-[40px] lg:h-[57px] lg:w-[57px]" />,
      textColor: "text-[var(--purple)]"
    }
  ]

  const listData = [
    {
      list: 'Open you file using the PDF editor',
    },
    {
      list: 'Select the Text tool in the top menu'
    },
    {
      list: 'Click anywhere on the page to start typing'
    },
    {
      list: 'Fill out PDF forms easily, even if no form inputs are present'
    },
    {
      list: 'Save and download your filled out document'
    }
  ]

  const cardsData = [
    {
      title: "Edit PDF",
      icon: <EditPdf />,
      link: "/editor"
    },
    {
      title: "Delete PDF",
      icon: <DeletePdf />,
      link: "/delete-pages"
    },
    {
      title: "Merge PDF",
      icon: <MergePdf />,
      link: "/pdf-merger"
    },
    {
      title: "Fill / Sign",
      icon: <FillSignPdf />,
      link: "/sign-pdf"
    },
    {
      title: "Reorder PDF",
      icon: <ReorderPdf />,
      link: "/reorder-pdf"
    },
    {
      title: "Rotate PDF",
      icon: <RotatePdf size={50} />,
      link: "/rotate-pdf"
    },
    {
      title: "PDF to Powerpoint",
      icon: <PdfToPowerpoint />,
      link: "/pdf-to-ppt"
    },
    {
      title: "PDF to JPG",
      icon: <PdfToJpgIcon size={50} />,
      link: "/pdf-to-jpg"
    },
    {
      title: "PDF to PNG",
      icon: <PdfToPNG />,
      link: "/pdf-to-png"
    },
    {
      title: "PDF to TEXT",
      icon: <PdfToText size={50} />,
    },
  ];
  return (
    <>
      {/* home-banner */}
      <section className="home-banner">
        <div className="container flex flex-col items-center justify-center sm:pt-10">
          <div className="banner-content space-y-4 text-center">
            <h1
              className="title text-2xl leading-9 sm:leading-11 md:text-[46px] text-primary"
              {...(mounted ? { 'data-aos': "zoom-in", 'data-aos-delay': "300" } : {})}
            >
              We Help with Your PDF Tasks
            </h1>
            <p
              className="subtitle text-base sm:text-xl text-[#3B3B3B]"
              {...(mounted ? { 'data-aos': "zoom-in", 'data-aos-delay': "300" } : {})}
            >
              Easy, pleasant and productive PDF editor
            </p>
            <Link href={'/editor'}>
              <button
                {...(mounted ? { 'data-aos': "zoom-in", 'data-aos-delay': "300" } : {})}
                className="btn btn-danger px-14 mx-auto mt-6"
              >
                Edit  PDF - it&apos;s FREE
              </button>
            </Link>
          </div>
        </div>
        <div className="container space-y-4 sm:space-y-8 pt-[60px] lg:pt-[120px]">
          <div
            {...(mounted ? { 'data-aos': "zoom-in", 'data-aos-delay': "300" } : {})}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5">
            {cardsData.map((card, index) => (
              <div key={index} className={`p-6 bg-white rounded-2xl shadow-[0px_10px_20px_0px_#2AA9FF33] hover:shadow-md hover:scale-105 transition-all duration-300 cursor-pointer group`} onClick={() => router.push(card.link)}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex items-center group-hover:scale-110 group-hover:-rotate-12 transition-all duration-300">{card.icon}</div>
                  <h3 className="font-semibold text-xl text-[var(--primary)]">{card.title}</h3>
                </div>
                <p className="text-sm text-[#3B3B3B] leading-6">Add text, links, images and shapes. Edit existing PDF text. Annotate PDF</p>
              </div>
            ))}
          </div>
        </div>
        <section className="convert-pdf-documents pt-[50px] sm:pt-[100px] pb-0">
          <div className="container">
            <div className="grid lg:grid-cols-[1fr_1.5fr] gap-x-8 gap-y-14 items-center sm:max-w-[90%] mx-auto">
              <div className="content-block">
                <h2 className="title sm:leading-12 mb-2 sm:mb-4">
                  Talk to Your PDF
                </h2>
                <p className="subtitle mb-4 sm:mb-6 2xl:mb-7 leading-7 sm:leading-8">
                  Talk to PDF AI lets you converse with your PDFs. Ask questions, get instant summaries, extract key insights, and chat with documents effortlessly. It&apos;s like having a personal assistant for every PDF, making research, reading, and data extraction faster and smarter.
                </p>
                <Link href={'#'}><button className="btn btn-danger min-w-[240px]">Let&apos;s Talk</button></Link>
              </div>
              <div className="image-block ">
                <LetsTalkSvg className="h-auto mx-auto lg:mx-0 lg:ms-auto w-[80%] lg:w-[90%] xl:w-[70%]" />
              </div>
            </div>
          </div>
        </section>
      </section>
      {/* Convert Word to PDF */}
      {/* <section className="word-to-pdf relative z-[1]">
        <div className="container">
          <div
            className="grid md:grid-cols-2 gap-8 lg:gap-12 items-center"
            {...(mounted ? { 'data-aos': "zoom-in", 'data-aos-delay': "300" } : {})}
          >
            <div className="content-block space-y-2 sm:space-y-3 2xl:space-y-5">
              <h2 className="title">
                Convert Word to PDF in Seconds
              </h2>
              <p className="subtitle">
                Quickly convert any Microsoft Word document to a perfectly formatted PDF. Simply upload your document and download the PDF. You can even convert multiple documents simultaneously.
              </p>
            </div>
            <div className="image-block">
              <Image unoptimized src={ExportImages.ConvertWordToPdf} alt="error" className="img-fluid mx-auto md:mx-0" height={400} width={500} />
            </div>
          </div>
        </div>
      </section> */}
      {/* How to convert pdf section */}
      {/* <section className="how-to-convert-section">
        <div className="container space-y-4 sm:space-y-8 relative">
          <h2
            className="title text-[var(--primary)] text-center"
            {...(mounted ? { 'data-aos': "zoom-in", 'data-aos-delay': "300" } : {})}
          >
            How to Convert Files to PDF
          </h2>
          <div
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-y-6 sm:gap-x-10"
            {...(mounted ? { 'data-aos': "zoom-in", 'data-aos-delay': "300" } : {})}
          >
            {pdfList.map((res, index) => <div key={index} className={`relative space-y-3 lg:space-y-5 sm:p-6 common-card cursor-pointer
                        bg-white/80 backdrop-blur-md shadow-lg border border-[var(--border-color)] 
                          rounded-2xl transition-all duration-500 hover:bg-white/40 hover:shadow-xl hover:scale-105`}>
              <div className="card-header flex items-center gap-3 lg:gap-4">
                <div>{res.fillIcon}</div>
                <h5 className={`text-lg lg:text-xl xl:text-2xl font-semibold ${res.textColor}`}>
                  {res.title}
                </h5>
              </div>
              <p className="text-sm lg:text-base">{res.text}</p>
            </div>
            )}
          </div>
        </div>
      </section> */}
      {/* Features Section */}
     
      <section className="convert-pdf-documents">
        <div className="container">
          <div className="grid lg:grid-cols-2 xl:grid-cols-[1.2fr_1fr] gap-8 items-center sm:max-w-[90%] mx-auto">
            <div className="image-block order-2 lg:order-1">
              {/* <Image src={ExportImages.EditYourPdf} alt="error" className="img-fluid me-auto" height={400} width={550} /> */}
              <EditYourPdfSvg className="mx-auto lg:mx-0 h-auto sm:me-auto w-[70%] lg:w-[85%] xl:w-[74%]"/>
            </div>
            <div className="content-block order-1 lg:order-2">
              <h2 className="title sm:leading-12 mb-2 sm:mb-4">
                Edit Your PDFs—The Easy Way
              </h2>
              <p className="subtitle mb-0 sm:mb-6 2xl:mb-7 leading-7 sm:leading-8">
                Working with documents shouldn&apos;t be difficult. That&apos;s why we&apos;ve made PDF editing simple—giving you the freedom and flexibility to handle your professional documents just the way you want.
              </p>
            </div>
          </div>
        </div>
      </section>
       <section className="convert-pdf-documents">
        <div className="container">
          <div className="grid lg:grid-cols-[1fr_1.5fr] gap-8 items-center sm:max-w-[90%] mx-auto">
            <div className="content-block">
              <h2 className="title sm:leading-12 mb-2 sm:mb-4">
                Convert Any File to PDF in Seconds
              </h2>
              <p className="subtitle mb-0 sm:mb-6 2xl:mb-7 leading-7 sm:leading-8">
                Quickly convert any Microsoft Word document to a perfectly formatted PDF. Simply upload your document and download the PDF. You can even convert multiple documents simultaneously.
              </p>
            </div>
            <div className="image-block">
              <Image src={ExportImages.ConvertFile} alt="error" className="img-fluid mx-auto lg:mx-0 lg:ms-auto h-auto w-[70%] lg:w-[80%] 2xl:w-[70%]" height={500} width={600} />
            </div>
          </div>
        </div>
      </section>
      {/* Process Section */}
      <ConvertPdfSteps title='How to Convert Files to PDF' bgColor/>

      {/* pdf type section */}
      {/* <section className="pdf-type-section bottom-waves">
        <div className="container relative">
          <div className="grid md:grid-cols-2 gap-10 lg:gap-16 items-end">
            <div
              className="image-block mx-auto md:mx-0 md:ms-auto"
              {...(mounted ? { 'data-aos': "zoom-in", 'data-aos-delay': "300" } : {})}
            >
              <Image unoptimized src={ExportImages.PdfTypeBanner} alt="error" className="img-fluid" height={340} width={400} />
            </div>
            <div className="content-block space-y-2 me-auto sm:space-y-3 2xl:space-y-5">
              <h2
                className="title mb-6"
                {...(mounted ? { 'data-aos': "zoom-in", 'data-aos-delay': "300" } : {})}
              >
                How to Type on a PDF
              </h2>
              <ul
                className="space-y-4 lg:space-y-5"
                {...(mounted ? { 'data-aos': "fade-up", 'data-aos-delay': "300" } : {})}
              >
                {listData.map((res, index) => <li key={index} className="flex items-center gap-2"><span><ChevronRightFill /></span>{res.list}</li>)}
              </ul>
              <button
                {...(mounted ? { 'data-aos': "zoom-in" } : {})}
                onClick={() => router.push('/sign-pdf')}
                className="btn btn-primary md:px-12 gap-4 mt-8"
              >
                Fill out PDF Files <ArrowRightFill />
              </button>
            </div>
          </div>
        </div>
      </section> */}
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
  );
}

export default HomePage;
