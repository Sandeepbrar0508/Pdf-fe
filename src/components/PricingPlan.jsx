"use client";

import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useAuth } from "@/hooks/useAuth";
import { useCreateSubscription } from "@/hooks/useCreateSubscription";
import { useCancelSubscription } from "@/hooks/useCancelSubscription";
import { ChevronRightFill } from "../../public/assets/icons/Icons";
// import { useQueryClient } from "@tanstack/react-query";
import ConfirmationModal from "./ConfirmationPopup";
import { useState } from "react";

export default function PricingPlan({ data }) {
  const [open, setOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const onClose = () => setOpen(false);
  const onCancelClose = () => setCancelOpen(false);
  const { data: auth, isPending: isAuthPending, refetch } = useAuth();
  const { mutate: createSubscription, isPending } = useCreateSubscription();
  const { mutate: cancelSubscription } = useCancelSubscription();
  const router = useRouter();
  const handlePurchase = () => {
    if (isAuthPending) {
      toast.info("Checking authentication status...");
      return;
    }

    if (!auth) {
      toast.error("Please log in to purchase a plan");
      router.push("/login");
      return;
    }
    const currentPrice = auth?.user?.subscription?.planId?.price;
    if (
      (currentPrice && data?.price > currentPrice) ||
      (currentPrice && data?.price < currentPrice)
    ) {
      setOpen(true);
      return;
    }
    createSubscription({
      planId: data._id,
      token: auth.token,
    });
  };

  const handleCanecelation = () => {
    console.log("Cancellation initiated");
    if (isAuthPending) {
      toast.info("Checking authentication status...");
      return;
    }
    // Show confirmation modal instead of directly cancelling
    setCancelOpen(true);
  };

  const confirmCancellation = () => {
    cancelSubscription(auth.token);
    const updatedAuth = {
      ...auth,
      user: {
        ...auth.user,
        subscription: null,
      },
    };
    localStorage.setItem("auth", JSON.stringify(updatedAuth));
    refetch();
    setCancelOpen(false);
  };
  console.log("Auth data:", auth?.user?.subscription?.planId?.price);

  const listData = [
    {
      list: "7 days access to PDF Merge Web",
    },
    // {
    //   list: "No access to PDF Merge Desktop",
    // },
    {
      list: "Access to essential PDF Merge tools",
    },
    // {
    //   list: "Limited document processing",
    // },
  ];
  return (
   <>
    <div
      className={`bg-white rounded-3xl sm:rounded-[40px] ${
        data?.isPopular ? "plan-active" : ""
      } transform transition-all lg:duration-300 hover:-translate-y-1 hover:shadow-[0px_14px_34px_0px_#D1DEF2]`}
    >
      <div className="px-4 xl:px-7 py-4 sm:py-4 xl:py-8 relative h-full flex flex-col">
        {data?.isPopular && (
          <div className="bg-[#3B66A7] font-medium rounded-md px-2 py-1 w-fit text-sm uppercase tracking-[4px] mb-4">
            Most Popular
          </div>
        )}
        <h3 className="text-xl font-bold mb-2">{data?.title || data?.name || 'Plan'}</h3>
        <div>
          {auth?.user?.subscription?.planId?.price == data?.price && (
            <div className="absolute top-[32px] end-[22px] bg-[var(--warning)] font-medium text-xs text-white rounded-md px-2 py-1 w-fit text-sm uppercase">
              Active
            </div>
          )}
          <div className="mb-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-4xl font-bold">${data?.price}</span>
            </div>
            <span className="text-gray-500">/{data?.name?.toLowerCase() || data?.title?.toLowerCase() || 'plan'}</span>
          </div>
          <ul className="space-y-2 mt-3 mb-4">
            {listData.map((res, index) => (
              <li
                key={index}
                className={`flex items-center gap-2 text-sm text-[#383838] ${
                  data?.isPopular ? "text-white" : ""
                }`}
              >
                <ChevronRightFill
                  size={18}
                  color={data?.isPopular ? "#BAD6FF" : "#1C3B6A"}
                />
                {res.list}
              </li>
            ))}
          </ul>
        </div>
        <button
          onClick={
            auth?.user?.subscription?.planId?.price === data?.price
              ? handleCanecelation
              : handlePurchase
          }
          disabled={isPending || isAuthPending}
          className={`w-full mt-auto mx-auto sm:w-[86%] btn rounded-[14px] font-medium transition-colors ${
            data?.isPopular
              ? "hover:bg-white hover:text-black disabled:bg-[#1c3b6a]"
              : "bg-[#EEF1FA] text-[#868B99] hover:bg-[var(--primary)] hover:text-white disabled:bg-gray-400"
          }`}
        >
          {isPending
            ? "Processing..."
            : (() => {
                const currentPrice = auth?.user?.subscription?.planId?.price;
                if (currentPrice === data?.price) return "Cancel";
                if (currentPrice && data?.price > currentPrice)
                  return "Upgrade";
                if (currentPrice && data?.price < currentPrice)
                  return "Downgrade";
                return "Select Plan";
              })()}
        </button>
      </div>
    </div>
    
    {/* Plan Change Confirmation Modal */}
    <ConfirmationModal 
      open={open} 
      onClose={onClose} 
      planId={data?._id}  
      token={auth?.token} 
      currentPlan={auth?.user?.subscription?.planId}
      newPlan={data}
    />
    
    {/* Cancellation Confirmation Modal */}
    {cancelOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 bg-opacity-40">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6 w-full max-w-[94%] mx-auto">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">Cancel Subscription</h2>
          <div className="text-gray-600 mb-6">
            <div className="space-y-3">
              <p className="text-sm">
                Are you sure you want to cancel your subscription for{" "}
                <span className="font-semibold text-red-600">
                  ${auth?.user?.subscription?.planId?.price}
                </span>{" "}
                {auth?.user?.subscription?.planId?.title || auth?.user?.subscription?.planId?.name} plan?
              </p>
              <p className="text-xs text-gray-500 mt-2">
                This action will cancel your subscription immediately and you will lose access to premium features.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onCancelClose}
              className="w-1/2 py-2 rounded-xl border border-gray-300 text-secondary hover:bg-gray-100 transition"
            >
              Keep Subscription
            </button>
            <button
              onClick={confirmCancellation}
              className="w-1/2 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-md transition"
            >
              Cancel Subscription
            </button>
          </div>
        </div>
      </div>
    )}
   </>
  );
}
