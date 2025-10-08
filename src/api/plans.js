

const baseUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;

export const fetchPlans = async () => {
  const response = await fetch(`${baseUrl}/api/fetch-plans`);
  if (!response.ok) {
    throw new Error('Failed to fetch plans');
  }
  return response.json();
};

export const createSubscription = async (planId, token) => {
  const response = await fetch(`${baseUrl}/api/subscription`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ planId }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create subscription');
  }
  return response.json();
};

export const cancelSubscription = async (token) => {
  console.log('Cancelling subscription with token:', token);
  const response = await fetch(`${baseUrl}/api/cancel-subscription`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to cancel subscription');
  }
  return response.json();
};