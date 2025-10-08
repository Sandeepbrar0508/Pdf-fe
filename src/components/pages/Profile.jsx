// src/pages/Profile.tsx
"use client";
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { FaArrowLeft, FaCopy, FaUser } from 'react-icons/fa';
import { IoMail } from 'react-icons/io5';
import { toast } from 'react-toastify';

export default function Profile() {
  const { data: auth, isPending } = useAuth();
  const router = useRouter();

  if (isPending) return <div className="text-center p-4">Loading...</div>;
  if (!auth) return <div className="text-center p-4 text-[var(--danger)]">Not authenticated</div>;

  return (
    <section className="profile">
      <div className="container max-w-lg">
        {/* Header with custom gradient */}
        <div className="flex items-center justify-between bg-gradient-to-r from-[var(--primary)] to-[var(--warning)] text-white px-4 sm:px-6 py-4 rounded-t-2xl shadow-md">
          <button
            className="flex items-center gap-1 text-sm hover:underline"
            onClick={() => router.back()}
          >
            <FaArrowLeft /> Back
          </button>
          <h2 className="text-lg font-semibold">Profile</h2>
        </div>

        {/* Glass Card */}
        <div className="relative bg-white/80 backdrop-blur-md border border-white/30 rounded-b-2xl shadow-xl px-4 sm:px-6 py-6 sm:py-8">
          {/* Avatar Circle */}
          <div className="absolute -top-10 left-1/2 transform -translate-x-1/2">
            <div data-aos="zoom-in" className="w-20 h-20 rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--warning)] flex items-center justify-center text-white text-5xl playfair-font font-medium shadow-lg">
              {auth.user.email.charAt(0).toUpperCase()}
            </div>
          </div>

          <div className="mt-12 space-y-6">
            {/* Email */}
            <div className="flex items-center gap-3">
              <span data-aos="zoom-in" className="p-1 h-11 min-w-11 w-11 flex items-center justify-center rounded-lg bg-[#1C3B6A]/10 text-[var(--primary)]">
                <IoMail className='text-xl' />
              </span>
              <p data-aos="zoom-in" className="flex flex-col">
                <span className="font-semibold">Email:</span><span className='text-sm block break-all'>{auth.user.email}</span>
              </p>
            </div>

            {/* User ID with Copy */}
            <div className="flex items-center gap-3 flex-wrap">
              <span data-aos="zoom-in" className="p-1 h-11 min-w-11 w-11 flex items-center justify-center rounded-lg bg-[#F2A619]/10 text-[var(--warning)]">
                <FaUser className='text-xl'/>
              </span>
              <p data-aos="zoom-in" className="flex flex-col">
                <span className="font-semibold">User ID:</span> <span className='text-sm tracking-[1px] block truncate'>{auth.user.id}</span>
              </p>
              <button
              data-aos="zoom-in"
                className="p-2 mt-auto ms-auto rounded-lg bg-[var(--warning)] text-white hover:opacity-90 transition"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(auth.user.id);
                    console.log('copied');
                    toast.success('User ID copied to clipboard!');
                  } catch (err) {
                    toast.error('Failed to copy User ID');
                  }
                }}
              >
                <FaCopy />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

  );
}