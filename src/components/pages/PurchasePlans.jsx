// src/pages/PurchasePlans.tsx
'use client';
import { useRouter } from 'next/navigation';
import { IoArrowBack } from 'react-icons/io5';
import PlanCard from '@/components/PlanCard';
import { usePlans } from '@/hooks/usePlans';
import CommonBanner from '../CommonBanner';

export default function PurchasePlans() {
  const router = useRouter();
  const { data: packages, isPending, error } = usePlans();

  // Only Free plan is static
  const freePlan = {
    planType: 'FREE',
    title: 'Free',
    price: 0,
    period: 'forever'
  };

  return (
    <>
      <CommonBanner heading="Select a Plan That's Right For You" subHeading="Plans Made Simple. Choices Made Easy." />
      <section id="pricing" className='common-bg h-full'>
        <div className="container mx-auto px-4">
          {/* Plan Cards */}
          <div data-aos="zoom-in" className="grid grid-cols-1 lg:grid-cols-3 gap-6 xl:gap-8 mx-auto bg-white shadow-[0px_4px_34px_0px_#0000001A] px-4 py-2 md:px-6 md:py-10 xl:p-6 rounded-4xl sm:rounded-[50px] lg:mt-[60px]">
            {/* Static Free Plan - Always First */}
            <PlanCard data={freePlan} isStatic={true} />
            
            {/* Dynamic Plans from Backend (Silver, Gold, and any other plans) */}
            {packages && packages.map((plan, index) => {
              // Auto-assign plan types based on position or price for testing
              let enhancedPlan = { ...plan };
              
              // If plan doesn't have explicit planType, try to determine it
              if (!plan.planType) {
                const planName = (plan.title || plan.name || '').toLowerCase();
                const price = plan.price || 0;
                
                if (planName.includes('silver') || (price >= 5 && price <= 20)) {
                  enhancedPlan.planType = 'SILVER';
                } else if (planName.includes('gold') || planName.includes('premium') || (price >= 20)) {
                  enhancedPlan.planType = 'GOLD';
                } else if (index === 0 && !planName.includes('free')) {
                  // First backend plan defaults to Silver
                  enhancedPlan.planType = 'SILVER';
                } else if (index === 1) {
                  // Second backend plan defaults to Gold
                  enhancedPlan.planType = 'GOLD';
                }
              }
              
              return (
                <PlanCard key={plan._id} data={enhancedPlan} isStatic={false} />
              );
            })}
          </div>

          {isPending && (
            <div className="text-center text-gray-600 mt-4">Loading plans...</div>
          )}
          {error && (
            <div className="text-center text-red-600 mt-4">Error loading plans: {error.message}</div>
          )}
        </div>
      </section>
    </>
  );
}