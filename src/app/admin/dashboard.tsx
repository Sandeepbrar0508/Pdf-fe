"use client";
import React from 'react';
import Sidebar from '../../components/admin/Sidebar';

const Dashboard = () => {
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
