// Utility types for plan restriction
export type PlanType = 'FREE' | 'SILVER' | 'GOLD';
export type FeatureType = 'edit' | 'merge' | 'watermark' | 'mindmap' | 'delete';

export interface Plan {
  planType: PlanType;
  price?: number;
  [key: string]: any;
}

export interface CheckPlanRestrictionResult {
  allowed: boolean;
  reason?: string;
}

export interface CheckPlanRestrictionArgs {
  file?: File;
  featureType: FeatureType;
  plan: Plan;
  mergeFileCount?: number;
  mindmapUsed?: number;
}

// Restriction matrix
const restrictions = {
  FREE: {
    maxFileSize: 100 * 1024 * 1024, // 100MB
    features: {
      edit: true,
      merge: { maxFiles: 3, maxTotalSize: 100 * 1024 * 1024 },
      watermark: true,
      mindmap: 1, // 1 free mindmap per account
    },
  },
  SILVER: {
    maxFileSize: 500 * 1024 * 1024, // 500MB
    features: {
      edit: true,
      merge: { maxFiles: 10, maxTotalSize: 500 * 1024 * 1024 },
      watermark: true,
      mindmap: Infinity,
    },
  },
  GOLD: {
    maxFileSize: Infinity,
    features: {
      edit: true,
      merge: { maxFiles: 99, maxTotalSize: Infinity },
      watermark: true,
      mindmap: Infinity,
    },
  },
} as const;

export function checkPlanRestriction({ file, featureType, plan, mergeFileCount, mindmapUsed }: CheckPlanRestrictionArgs): CheckPlanRestrictionResult {
  const planType = plan?.planType?.toUpperCase() as PlanType || 'FREE';
  const planConfig = restrictions[planType] || restrictions.FREE;

  // File size check for delete feature
  if (featureType === 'delete' && file) {
    if (planType === 'FREE' && file.size > 100 * 1024 * 1024) {
      return { allowed: false, reason: 'In Free plan, only files up to 100MB can be used for Delete Pages.' };
    }
    if (planType === 'SILVER' && file.size > 500 * 1024 * 1024) {
      return { allowed: false, reason: 'In Silver plan, only files up to 500MB can be used for Delete Pages.' };
    }
    if (planType === 'GOLD' && file.size <= 500 * 1024 * 1024) {
      return { allowed: false, reason: 'In Gold plan, only files above 500MB can be used for Delete Pages.' };
    }
  }

  // File size check
  if (file && file.size > planConfig.maxFileSize) {
    return { allowed: false, reason: `File exceeds plan limit (${planConfig.maxFileSize / (1024 * 1024)}MB)` };
  }

  // Feature-specific checks
  if (featureType === 'edit' && !planConfig.features.edit) {
    return { allowed: false, reason: 'Edit feature not available in your plan.' };
  }
  if (featureType === 'merge') {
    if (mergeFileCount && mergeFileCount > planConfig.features.merge.maxFiles) {
      return { allowed: false, reason: `Merge limit exceeded (${planConfig.features.merge.maxFiles} files allowed)` };
    }
    // You can add logic for total size, etc.
    return { allowed: true };
  }
  if (featureType === 'watermark' && !planConfig.features.watermark) {
    return { allowed: false, reason: 'Watermark removal not available in your plan.' };
  }
  if (featureType === 'mindmap') {
    if (planConfig.features.mindmap !== Infinity && mindmapUsed && mindmapUsed >= planConfig.features.mindmap) {
      return { allowed: false, reason: 'No free mindmaps left in your plan.' };
    }
    return { allowed: true };
  }

  // Default: allowed
  return { allowed: true };
}
