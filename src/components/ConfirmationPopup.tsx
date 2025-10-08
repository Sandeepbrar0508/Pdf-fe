"use client";

import { useCreateSubscription } from "@/hooks/useCreateSubscription";
import { useEffect, useRef } from "react";

export default function ConfirmationModal({
  open,
  onClose,
  planId,
  token,
  currentPlan,
  newPlan,
}: {
  open: boolean;
  onClose: () => void;
  planId: string;
  token: string;
  onConfirm: () => void;
  currentPlan?: any;
  newPlan?: any;
}) {
    const { mutate: createSubscription } = useCreateSubscription();
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open, onClose]);

  if (!open) return null;

  const handlePurchase = async () => {
    try {
      createSubscription({
      planId,
      token
    }as any);
    } catch (error) {
      console.error("Error creating checkout session:", error);
    }
}

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 bg-opacity-40">
      <div
        ref={modalRef}
        className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6 w-full max-w-[94%] mx-auto"
      >
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Confirm Plan Change</h2>
        <div className="text-gray-600 mb-6">
          {currentPlan && newPlan ? (
            <div className="space-y-3">
              <p className="text-sm">
                Your current subscription for <span className="font-semibold text-red-600">${currentPlan.price}</span> will be cancelled immediately.
              </p>
              <p className="text-sm">
                You will be charged <span className="font-semibold text-green-600">${newPlan.price}</span> for the {newPlan.title || newPlan.name} plan.
              </p>
              <p className="text-xs text-gray-500 mt-2">
                This change will take effect immediately upon confirmation.
              </p>
            </div>
          ) : (
            <p>Please confirm you want to update the plan?</p>
          )}
        </div>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="w-1/2 py-2 rounded-xl border border-gray-300 text-secondary hover:bg-gray-100 transition"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              handlePurchase();
              onClose();
            }}
            className="w-1/2 py-2 btn btn-primary text-white rounded-xl shadow-md transition"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}
