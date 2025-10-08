"use client";
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '../../../components/admin/Sidebar';

const Dashboard = () => {
    const router = useRouter();

    useEffect(() => {
        const auth = typeof window !== 'undefined' ? localStorage.getItem('auth') : null;
        if (!auth) {
        router.replace('/admin');
        } else {
        try {
            const user = JSON.parse(auth);
            if (!user?.user?.role || user.user.role !== 'admin') {
                router.replace('/admin');
            }
        } catch {
            router.replace('/admin');
        }
        }
    }, [router]);

    return (
        <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 p-8 bg-gray-50">
            <h1 className="text-3xl font-bold mb-4">Admin Dashboard</h1>
            {/* Add dashboard widgets/stats here */}
            <div className="mt-8">Welcome to the admin dashboard!</div>
        </main>
        </div>
    );
};

export default Dashboard;
