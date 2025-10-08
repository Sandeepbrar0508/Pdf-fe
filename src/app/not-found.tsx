"use client";

import Image from "next/image";
import { ExportImages } from "../../public/assets/images/ExportImages";

export default function NotFound() {
  return (
    <section className="not-found-section">
      <div className="container">
        <div className="space-y-8 text-center">
          <Image src={ExportImages.NotFoundImage} height={400} width={500} alt="not-found icon" className="img-fluid mx-auto" />

          <h2 className="text-2xl text-[var(--primary)]">Oops! The page you&apos;re looking for doesn&apos;t exist.</h2>

          <button className="btn btn-danger px-10 min-w-[200px] mx-auto">Go Back</button>
        </div>
      </div>
    </section>
  );
}
