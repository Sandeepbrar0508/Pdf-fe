"use client";

import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useAuth } from "@/hooks/useAuth";
import { useCreateSubscription } from "@/hooks/useCreateSubscription";
import { useCancelSubscription } from "@/hooks/useCancelSubscription";
import { ChevronRightFill } from "../../public/assets/icons/Icons";
import ConfirmationModal from "./ConfirmationPopup";
import { useState } from "react";

// Types
interface PlanFeature {
  list: string;
  available: boolean;
  note?: string;
}

interface PlanData {
  _id?: string;
  title?: string;
  name?: string;
  price?: number;
  period?: string;
  isPopular?: boolean;
  planType?: string; // Allow any string value for flexibility
  features?: PlanFeature[];
  limitations?: string[];
  specifications?: string[];
}

interface PlanCardProps {
  plan?: PlanData;
  planType?: string;
  data?: PlanData; // For backward compatibility
  isStatic?: boolean;
}

export default function PlanCard({ plan, planType: propPlanType, data}: PlanCardProps) {
  const [open, setOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const onClose = () => setOpen(false);
  const onCancelClose = () => setCancelOpen(false);
  const { data: auth, isPending: isAuthPending, refetch } = useAuth();
  const { mutate: createSubscription, isPending } = useCreateSubscription();
  const { mutate: cancelSubscription, isPending: isCancelling } = useCancelSubscription();
  const router = useRouter();

  // Use either plan or data prop for backward compatibility
  const planData = plan || data;

  // Auto-detect plan type from various sources
  let detectedPlanType = propPlanType || planData?.planType;
  
  if (!detectedPlanType && planData) {
    // Auto-detection logic based on plan properties
    if (planData.price === 0 || planData.title?.toLowerCase().includes('free') || planData.name?.toLowerCase().includes('free')) {
      detectedPlanType = 'FREE';
    } else if (planData.title?.toLowerCase().includes('silver') || planData.name?.toLowerCase().includes('silver')) {
      detectedPlanType = 'SILVER';
    } else if (planData.title?.toLowerCase().includes('gold') || planData.name?.toLowerCase().includes('gold')) {
      detectedPlanType = 'GOLD';
    } else if (planData.price && planData.price > 0) {
      detectedPlanType = 'PAID';
    } else {
      detectedPlanType = 'FREE';
    }
  }

  // Final fallback
  const finalPlanType = detectedPlanType || 'FREE';

  // Plan configurations
  const configs = {
    FREE: {
      color: 'text-gray-600',
      bgGradient: 'bg-gradient-to-br from-gray-50 to-gray-100',
      borderColor: 'border-gray-200',
      badgeColor: 'bg-gray-100 text-gray-600',
      buttonColor: 'bg-gray-600 hover:bg-gray-700',
      iconColor: 'text-gray-600',
      price: 0,
      period: 'Free Forever',
      title: 'Free Plan',
      badge: 'Free'
    },
    SILVER: {
      color: 'text-gray-700',
      bgGradient: 'bg-gradient-to-br from-gray-100 to-gray-200',
      borderColor: 'border-gray-300',
      badgeColor: 'bg-gray-200 text-gray-700',
      buttonColor: 'bg-gray-700 hover:bg-gray-800',
      iconColor: 'text-gray-700',
      price: 9.99,
      period: 'per month',
      title: 'Silver Plan',
      badge: 'Popular'
    },
    GOLD: {
      color: 'text-yellow-600',
      bgGradient: 'bg-gradient-to-br from-yellow-50 to-yellow-100',
      borderColor: 'border-yellow-300',
      badgeColor: 'bg-yellow-100 text-yellow-800',
      buttonColor: 'bg-yellow-600 hover:bg-yellow-700',
      iconColor: 'text-yellow-600',
      price: 19.99,
      period: 'per month',
      title: 'Gold Plan',
      badge: 'Premium'
    },
    PAID: {
      color: 'text-blue-600',
      bgGradient: 'bg-gradient-to-br from-blue-50 to-blue-100',
      borderColor: 'border-blue-300',
      badgeColor: 'bg-blue-100 text-blue-800',
      buttonColor: 'bg-blue-600 hover:bg-blue-700',
      iconColor: 'text-blue-600',
      price: 14.99,
      period: 'per month',
      title: 'Paid Plan',
      badge: 'Standard'
    }
  };

  const getPlanConfig = () => {
    // Normalize planType to uppercase for consistency
    const normalizedPlanType = (finalPlanType?.toUpperCase() || 'FREE') as keyof typeof configs;
    
    // Validate that the normalized plan type exists in our configs
    if (!configs[normalizedPlanType]) {
      console.warn(`Unknown plan type: ${finalPlanType}, defaulting to FREE`);
      return {
        ...configs.FREE,
        title: planData?.title || planData?.name || configs.FREE.title,
        price: planData?.price ?? configs.FREE.price,
        period: planData?.period || configs.FREE.period,
      };
    }
    
    const config = configs[normalizedPlanType];
    
    return {
      ...config,
      title: planData?.title || planData?.name || config.title,
      price: planData?.price ?? config.price,
      period: planData?.period || config.period,
    };
  };

  const config = getPlanConfig();
  
  // Get default features based on plan type
  const getDefaultFeatures = () => {
    const normalizedPlanType = (finalPlanType?.toUpperCase() || 'FREE') as keyof typeof defaultFeatures;
    
    const defaultFeatures = {
      FREE: [
        { list: "Files up to 100 MB only", available: true },
        { list: "Merge up to 3 files", available: true },
        { list: "All outputs have watermark", available: true },
        { list: "1 free MindMap per account", available: true },
        { list: "Limited summarize (5/day)", available: true },
        { list: "Limited Talk to PDF (10/day)", available: true },
        { list: "No edit functionality", available: false },
        { list: "No watermark control", available: false },
        { list: "Files above 100 MB", available: false },
        { list: "Advanced merge features", available: false }
      ],
      SILVER: [
        { list: "Files up to 500 MB", available: true },
        { list: "Edit functionality included", available: true },
        { list: "Merge up to 10 files or up to 500 MB total", available: true },
        { list: "Add watermark (100MB-500MB files)*", available: true, note: "* Feature planned but not implemented" },
        { list: "Remove watermark (0MB-500MB files)", available: true },
        { list: "MindMap (100MB-500MB files)", available: true },
        { list: "Unlimited summarize", available: true },
        { list: "Unlimited Talk to PDF", available: true },
        { list: "Files above 500 MB", available: false },
        { list: "Merge more than 10 files", available: false }
      ],
      GOLD: [
        { list: "Unlimited file size", available: true },
        { list: "Edit functionality (500MB and above)", available: true },
        { list: "Merge above 10 files (up to 99 files, above 500MB)", available: true },
        { list: "Add watermark (500MB or above)", available: true },
        { list: "Remove watermark (above 500MB)", available: true },
        { list: "MindMap (above 500MB files)", available: true },
        { list: "Unlimited summarize", available: true },
        { list: "Unlimited Talk to PDF", available: true },
        { list: "Priority support", available: true },
        { list: "Advanced features", available: true }
      ],
      PAID: [
        { list: "Access to all PDF tools", available: true },
        { list: "Unlimited file processing", available: true },
        { list: "Priority support", available: true },
        { list: "Advanced features", available: true }
      ]
    };

    return defaultFeatures[normalizedPlanType] || defaultFeatures.FREE;
  };

  // Get default limitations
  // const getDefaultLimitations = () => {
  //   const normalizedPlanType = (finalPlanType?.toUpperCase() || 'FREE') as keyof typeof limitations;
    
  //   const limitations = {
  //     FREE: [
  //       "File size limit: 100 MB maximum",
  //       "All output files include watermark",
  //       "Merge limited to 3 files",
  //       "No edit features",
  //       "1 MindMap generation per account",
  //       "Limited daily usage for some features"
  //     ],
  //     SILVER: [
  //       "File size: Up to 500 MB",
  //       "Merge: Max 10 files or 500 MB total",
  //       "Watermark control for specific file sizes",
  //       "MindMap for 100MB-500MB files",
  //       "Full edit access"
  //     ],
  //     GOLD: [
  //       "File size: Unlimited",
  //       "Merge: 11-99 files above 500 MB total",
  //       "Full watermark control for large files",
  //       "MindMap for files above 500MB",
  //       "Edit access for files 500MB and above",
  //       "Priority customer support"
  //     ],
  //     PAID: [
  //       "Premium features included",
  //       "Priority support available"
  //     ]
  //   };

  //   return limitations[normalizedPlanType] || limitations.FREE;
  // };

  const features = planData?.features || getDefaultFeatures();
  // const limitations = planData?.limitations || getDefaultLimitations();
  // const specifications = planData?.specifications || limitations;

  // Show confirmation modal for upgrade/downgrade
  const handleAction = () => {
    if (finalPlanType === 'FREE') {
      handleSignUp();
      return;
    }
    const currentPrice = auth?.user?.subscription?.planId?.price;
    const planPrice = planData?.price || config.price;
    if (currentPrice && planPrice !== currentPrice) {
      setOpen(true); // Show confirmation modal for upgrade/downgrade
      return;
    }
    handlePurchase();
  };

  const handleSignUp = () => {
    if (isAuthPending) {
      toast.info("Checking authentication status...");
      return;
    }

    if (!auth) {
      router.push("/signup");
      return;
    }

    toast.info("You already have access to the free plan!");
  };

  const handlePurchase = () => {
    if (isAuthPending) {
      toast.info("Checking authentication status...");
      return;
    }

    if (!auth) {
      router.push("/login");
      return;
    }

    if (!planData?._id) {
      toast.error("Plan ID is required for subscription");
      return;
    }

    // Direct purchase without confirmation for now
    let token = auth?.token;
    if (!token && typeof window !== 'undefined') {
      token = window.localStorage.getItem('token');
    }
    if (!token) {
      toast.error("Authentication token not found");
      return;
    }

    // @ts-expect-error - Type issue with mutation hook
    createSubscription({
      planId: planData._id,
      token: token,
    });
  };

  // Show cancellation confirmation popup
  const handleCancellation = () => {
    setCancelOpen(true);
  };

  const confirmPurchase = () => {
    if (!planData?._id) {
      toast.error("Plan ID is required");
      return;
    }

    let token = auth?.token;
    if (!token && typeof window !== 'undefined') {
      token = window.localStorage.getItem('token');
    }
    if (!token) {
      toast.error("Authentication token not found");
      return;
    }

    // @ts-expect-error - Type issue with mutation hook
    createSubscription({
      planId: planData._id,
      token: token,
    });
    setOpen(false);
  };

  const confirmCancellation = () => {
    let token = auth?.token;
    if (!token && typeof window !== 'undefined') {
      token = window.localStorage.getItem('token');
    }
    if (!token) {
      toast.error("Authentication token not found");
      return;
    }
    
    // Call cancel subscription with token
    cancelSubscription(token, {
      onSuccess: () => {
        // Update local auth state to remove subscription
        if (auth && typeof window !== 'undefined') {
          // Create a deep copy of the auth object
          const updatedAuth = JSON.parse(JSON.stringify(auth));
          
          // Set subscription to null
          if (updatedAuth.user) {
            updatedAuth.user.subscription = null;
          }
          
          // Update localStorage with the modified auth object
          localStorage.setItem('auth', JSON.stringify(updatedAuth));
          
          // Refetch auth data to update the UI
          refetch();
          
          // Additional success feedback
          // toast.success('Your subscription has been cancelled successfully');
        }
        
        setCancelOpen(false);
      },
      onError: (error) => {
        toast.error(error.message || 'Failed to cancel subscription');
        setCancelOpen(false);
      }
    });
  };

  // Determine current plan and upgrade/downgrade
  const currentPrice = auth?.user?.subscription?.planId?.price;
  const isCurrentPlan = currentPrice === (planData?.price || config.price);
  const isFreeAndLoggedIn = finalPlanType === 'FREE' && auth;

  const getActionButtonText = () => {
    console.log(auth?.user?.subscription?.planId?.price,isCurrentPlan)
    if (isCurrentPlan) return "Cancel";
    if (currentPrice && (planData?.price || config.price) > currentPrice) return "Upgrade";
    if (currentPrice && (planData?.price || config.price) < currentPrice) return "Downgrade";
    if (finalPlanType === 'FREE') return auth ? "Current Plan" : "Get Started";
    return "Select Plan";
  };

  return (
    <>
      <div className={`relative p-6 rounded-2xl border-2 ${config.borderColor} ${config.bgGradient} shadow-lg transition-all duration-300 hover:shadow-xl transform hover:-translate-y-1`}>
        {/* Popular Badge */}
        {(planData?.isPopular || finalPlanType === 'SILVER') && (
          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
            <span className={`px-4 py-1 text-xs font-semibold rounded-full ${config.badgeColor}`}>
              {config.badge}
            </span>
          </div>
        )}

        {/* Plan Header */}
        <div className="text-center mb-6 relative">
          <h3 className={`text-2xl font-bold ${config.color} mb-2`}>
            {detectedPlanType}
          </h3>
          <div className={`text-4xl font-black ${config.color} mb-1`}>
            ${config.price}
            {config.price > 0 && (
              <span className="text-base font-normal text-gray-500 ml-1">
                /{config.period}
              </span>
            )}
          </div>
          {config.price === 0 && (
            <p className="text-sm text-gray-500">{config.period}</p>
          )}
          {/* Active badge */}
          {/* {isCurrentPlan && (
            <div className="absolute top-[32px] right-[22px] bg-[var(--warning)] font-medium text-xs text-white rounded-md px-2 py-1 w-fit text-sm uppercase">
              Active
            </div>
          )} */}
        </div>

        {/* Features List */}
        <div className="space-y-4 mb-8">
          <h4 className="font-semibold text-gray-800 border-b border-gray-200 pb-2">
            Features Included:
          </h4>
          <ul className="space-y-3">
            {features.map((feature: PlanFeature, index: number) => (
              <li key={index} className="flex items-start space-x-3">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center mt-0.5 ${
                  feature.available 
                    ? `${config.iconColor} bg-current bg-opacity-20` 
                    : 'bg-gray-300'
                }`}>
                  {feature.available ? (
                    <ChevronRightFill className="w-3 h-3 text-white" />
                  ) : (
                    <span className="text-gray-500 text-xs">×</span>
                  )}
                </div>
                <div className="flex-1">
                  <span className={`text-sm ${
                    feature.available ? 'text-gray-700' : 'text-gray-400 line-through'
                  }`}>
                    {feature.list}
                  </span>
                  {feature.note && (
                    <p className="text-xs text-orange-600 mt-1">{feature.note}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Specifications/Limitations */}
        {/* {specifications && specifications.length > 0 && (
          <div className="space-y-4 mb-8">
            <h4 className="font-semibold text-gray-800 border-b border-gray-200 pb-2">
              Plan Details:
            </h4>
            <ul className="space-y-2">
              {specifications.map((spec: string, index: number) => (
                <li key={index} className="flex items-start space-x-2">
                  <span className="text-gray-400 mt-1">•</span>
                  <span className="text-sm text-gray-600">{spec}</span>
                </li>
              ))}
            </ul>
          </div>
        )} */}

        {/* Action Button */}
        <button
          onClick={
            isCurrentPlan
              ? handleCancellation
              : handleAction
          }
          disabled={isPending || isFreeAndLoggedIn}
          className={`w-full py-3 px-6 rounded-xl font-semibold transition-all duration-200 ${
            isFreeAndLoggedIn
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : isCurrentPlan
              ? 'bg-red-500 hover:bg-red-600 text-white'
              : `${config.buttonColor} text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5`
          } ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isPending ? 'Processing...' : getActionButtonText()}
        </button>

        {/* Current Plan Indicator */}
        {isCurrentPlan && (
          <div className="mt-3 text-center">
            <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded-full">
              ✓ Active Plan
            </span>
          </div>
        )}
      </div>

      {/* Purchase Confirmation Modal */}
      <ConfirmationModal
        open={open}
        onClose={onClose}
        planId={planData?._id || ''}
  token={(auth?.token || (typeof window !== 'undefined' ? window.localStorage.getItem('token') : '')) || ''}
        onConfirm={confirmPurchase}
        currentPlan={auth?.user?.subscription?.planId}
        newPlan={planData}
      />

      {/* Cancellation Confirmation Modal */}
      {cancelOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 bg-opacity-40">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6 w-full max-w-[94%] mx-auto">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">Cancel Subscription</h2>
            <div className="text-gray-600 mb-6">
              <div className="space-y-3">
                <p className="text-sm">
                  Are you sure you want to cancel your subscription for{' '}
                  <span className="font-semibold text-red-600">
                    ${auth?.user?.subscription?.planId?.price}
                  </span>{' '}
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
                disabled={isCancelling}
                className={`w-1/2 py-2 rounded-xl border border-gray-300 text-secondary ${isCancelling ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'} transition`}
              >
                Keep Subscription
              </button>
              <button
                onClick={confirmCancellation}
                disabled={isCancelling}
                className={`w-1/2 py-2 ${isCancelling 
                  ? 'bg-red-400' 
                  : 'bg-red-600 hover:bg-red-700'} text-white rounded-xl shadow-md transition flex items-center justify-center`}
              >
                {isCancelling ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </>
                ) : (
                  'Cancel Subscription'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
