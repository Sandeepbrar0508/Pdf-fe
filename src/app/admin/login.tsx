"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { login } from '../../api/authApi';

const AdminLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            const res = await login({ email, password });
            if (res?.user?.role === 'admin') {
                localStorage.setItem('auth', JSON.stringify(res));
                router.push('/admin/dashboard');
            } else {
                setError('Access denied: Only admins can access this panel.');
            }
        } catch (err: any) {
            setError(err.message || 'Login failed');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen">
        <form onSubmit={handleLogin} className="bg-white p-8 rounded shadow-md w-96">
            <h2 className="text-2xl font-bold mb-6 text-center">Admin Login</h2>
            {error && <p className="text-red-500 mb-4">{error}</p>}
            <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full p-2 mb-4 border rounded"
            required
            />
            <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full p-2 mb-6 border rounded"
            required
            />
            <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">Login</button>
        </form>
        </div>
    );
};

export default AdminLogin;
