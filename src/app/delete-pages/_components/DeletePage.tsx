import Link from "next/link";
import React from "react";

export const DeletePages = () => {
    return (
        <section className="relative delete-get-started">
            <div className="container">
                <div className="bg-[#1c3b6a] px-8 sm:px-[70px] py-[40px] sm:py-[100px] rounded-[40px] sm:rounded-[70px]">
                    <div className="relative text-center space-y-3 sm:space-y-6 text-white">
                        <h2 className="title text-white" data-aos="zoom-in">
                            Delete Pages From Your PDF Now
                        </h2>
                        <p className="max-w-2xl subtitle mb-5 sm:mb-8 mx-auto text-white opacity-80" data-aos="zoom-in">
                            Our engine makes quick work of file editing for PDFs. Just upload a
                            PDF or other document to get started!
                        </p>
                        <Link href={'#'}>
                            <button data-aos="zoom-in" className="btn btn-danger bg-transparent text-white border border-white mx-auto px-12 hover:border-[var(--blue)]">
                                Get Started
                            </button>
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
};
