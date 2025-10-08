"use client";
import React, { ReactNode } from 'react'
import Header from "@/components/Header";
import AdminHeader from "@/components/admin/Header";
import { usePathname } from 'next/navigation';
import Footer from './Footer';
import AdminFooter from './admin/Footer';
import Image from 'next/image';
import { ExportImages } from '../../public/assets/images/ExportImages';
import Link from 'next/link';
const CommonLayout = ({ children, }: { children: ReactNode; }) => {
    const pathname = usePathname()
    const authRoutes = ["/login", "/signup", "/forget-password", "/email-verification", '/reset-password', '/admin',];
    return (
        <div className='main-container flex flex-col h-dvh'>
            {authRoutes.includes(pathname) ?
                <div className='auth-layout flex flex-1 flex-col items-center justify-center p-4 relative'>
                    <Link href={'/'}><Image src={ExportImages.LogoWhite} height={38} width={150} alt='logo' /></Link>
                    <main className="py-1 sm:p-4">
                        {children}
                    </main>
                </div>
                :
                <div className='common-layout flex-1 flex flex-col'>
                    {pathname.startsWith('/admin/') ? <AdminHeader /> : <Header />}
                    <main className="flex flex-col flex-1">
                        {children}
                    </main>
                    {pathname.startsWith('/admin/') ? <AdminFooter /> : <Footer />}
                </div>
            }
        </div>
    )
}

export default CommonLayout