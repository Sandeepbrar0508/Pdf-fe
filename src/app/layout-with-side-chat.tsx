import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import CommonLayout from "@/components/CommonLayout";
import ChatWidget from "@/components/ChatWidget";
import ReactQueryProvider from "@/components/providers/ReactQueryProvider";
import { SideChatProvider } from "@/context/SideChatContext";
import AppLayoutWithChat from "@/components/AppLayoutWithChat";
import ChatToggleButton from "@/components/ChatToggleButton";

import NoSSR from "@/components/NoSSR";
import HydrationGuard from "@/components/HydrationGuard";

const poppins = Poppins({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "PDF Merger - AI-Powered Document Processing",
  description: "Convert, merge, and process PDF documents with AI assistance",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${poppins.className} antialiased`} suppressHydrationWarning>
        <HydrationGuard />
        <ReactQueryProvider>
          <SideChatProvider>
            <AppLayoutWithChat>
              <CommonLayout>{children}</CommonLayout>
              
              <NoSSR>
                {/* Keep the original ChatWidget for now - you can remove this later */}
                <ChatWidget />
                
                {/* New side chat toggle button */}
                <ChatToggleButton />
              </NoSSR>
            </AppLayoutWithChat>
          </SideChatProvider>
        </ReactQueryProvider>
      </body>
    </html>
  );
}
