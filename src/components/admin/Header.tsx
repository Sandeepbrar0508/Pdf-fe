import React, { useState } from 'react';
import { IoLogOut } from 'react-icons/io5';
import { logout } from '../../api/authApi';
import Image from 'next/image';
import Link from 'next/link';

const AdminHeader = () => {
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const handleLogout = async () => {
        setIsLoggingOut(true);
        await logout();
        window.location.href = '/admin';
    };

    return (
        <header className="w-full bg-blue-900 text-white py-4 px-8 flex items-center justify-between shadow">
        <Link href={`/admin/dashboard`} className="font-bold text-2xl">Admin Panel</Link>
        <div className="flex items-center gap-4">
            {/* Profile placeholder */}
            <div className="flex items-center gap-2">
            <Image
                src="/assets/images/admin.png"
                alt="Profile"
                width={32}
                height={32}
                className="rounded-full border"
            />
            </div>
            <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="btn btn-primary py-2 h-9 px-3 sm:px-4 rounded-md hover:border-white flex items-center gap-2"
            >
            <IoLogOut /> {isLoggingOut ? "Logging out..." : "Logout"}
            </button>
        </div>
        </header>
    );
};

export default AdminHeader;
