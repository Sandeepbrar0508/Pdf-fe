"use client";
import React, { useEffect, useState } from 'react';
import Sidebar from '../../../components/admin/Sidebar';

const fetchUsers = async () => {
    // Replace with your actual API endpoint
    const res = await fetch(process.env.NEXT_PUBLIC_BACKEND_API_URL+'/api/users');
    if (!res.ok) throw new Error('Failed to fetch users');
    return res.json();
};

type User = {
    _id: string;
    username: string;
    email: string;
    subscription?: {
        plan?: string;
        expiryDate?: string;
    };
};

const UsersPage = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [filter, setFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const usersPerPage = 10;

    useEffect(() => {
        fetchUsers().then(data => {
            setUsers(data);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    const filteredUsers = users.filter(user =>
        (user.username && user.username.toLowerCase().includes(filter.toLowerCase())) ||
        (user.email && user.email.toLowerCase().includes(filter.toLowerCase()))
    );

    const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
    const paginatedUsers = filteredUsers.slice((currentPage - 1) * usersPerPage, currentPage * usersPerPage);

    return (
        <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 p-8 bg-gray-50">
            <h1 className="text-2xl font-bold mb-6">Users</h1>
            <input
            type="text"
            placeholder="Filter by username or email"
            value={filter}
            onChange={e => setFilter(e.target.value)}
            className="mb-4 p-2 border rounded w-64"
            />
            {loading ? (
            <div>Loading...</div>
            ) : (
            <div className="w-full flex flex-col items-center">
                <table className="min-w-full bg-white border rounded shadow mx-auto">
                    <thead>
                    <tr>
                        <th className="py-2 px-4 border-b text-center">S.No.</th>
                        <th className="py-2 px-4 border-b text-center">Email</th>
                        <th className="py-2 px-4 border-b text-center">Subscription Plan</th>
                        <th className="py-2 px-4 border-b text-center">Price</th>
                        <th className="py-2 px-4 border-b text-center">Expiry Date</th>
                    </tr>
                    </thead>
                    <tbody>
                    {paginatedUsers.map((user: any, i: number) => {
                        const sub = user.subscriptions && user.subscriptions.length > 0 ? user.subscriptions[0] : null;
                        let expiryDate = '-';
                        if (sub && sub.startDate && sub.plan?.title) {
                            const start = new Date(sub.startDate);
                            if (sub.plan.title.toLowerCase().includes('week')) {
                                start.setDate(start.getDate() + 7);
                            } else if (sub.plan.title.toLowerCase().includes('month')) {
                                start.setMonth(start.getMonth() + 1);
                            } else if (sub.plan.title.toLowerCase().includes('year')) {
                                start.setFullYear(start.getFullYear() + 1);
                            }
                            expiryDate = start.toLocaleDateString();
                        }
                        return (
                            <tr key={user._id}>
                                <td className="py-2 px-4 border-b text-center">{(currentPage - 1) * usersPerPage + i + 1}.</td>
                                <td className="py-2 px-4 border-b text-center">{user.email}</td>
                                <td className="py-2 px-4 border-b text-center">{sub?.plan?.title || '-'}</td>
                                <td className="py-2 px-4 border-b text-center">{sub?.plan?.price ? `$${sub.plan.price}` : '-'}</td>
                                <td className="py-2 px-4 border-b text-center">{expiryDate}</td>
                            </tr>
                        );
                    })}
                    </tbody>
                </table>
                <div className="flex justify-center items-center mt-4 gap-2">
                    <button
                        onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-1 rounded border bg-gray-200 disabled:opacity-50"
                    >Prev</button>
                    <span>Page {currentPage} of {totalPages}</span>
                    <button
                        onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="px-3 py-1 rounded border bg-gray-200 disabled:opacity-50"
                    >Next</button>
                </div>
            </div>
            )}
        </main>
        </div>
    );
};

export default UsersPage;
