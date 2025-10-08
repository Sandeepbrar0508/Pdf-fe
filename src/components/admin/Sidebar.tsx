import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const Sidebar = () => {
    const pathname = usePathname();
    const links = [
        { href: '/admin/dashboard', label: 'Dashboard' },
        { href: '/admin/users', label: 'Users' },
        { href: '/admin/plans', label: 'Subscription Plans' },
        // Add more sidebar links as needed
    ];
    return (
        <aside className="w-64 bg-white shadow-md h-screen p-6">
            <nav>
                <ul className="space-y-4">
                    {links.map(link => (
                        <li key={link.href}>
                            <Link
                                href={link.href}
                                className={`text-lg font-semibold hover:text-blue-600 ${pathname === link.href ? 'text-blue-600 font-bold' : ''}`}
                            >
                                {link.label}
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </aside>
    );
};

export default Sidebar;
