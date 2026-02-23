import { env } from '../config/env';

interface DataServiceResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
}

interface SubscriptionUpdatePayload {
  subscription: {
    planId: string;
    startDate: Date;
    endDate: Date;
    status: 'active' | 'expired' | 'cancelled';
  };
}

export const updateOrganizationSubscription = async (
  orgId: string,
  subscriptionData: SubscriptionUpdatePayload
): Promise<boolean> => {
  try {
    const response = await fetch(
      `${env.dataServiceUrl}/api/organizations/${orgId}`,
      {
        method: 'PUT',
        headers: {
          'x-internal-secret': env.internalSecret,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(subscriptionData),
      }
    );

    console.log(`Data service response status: ${JSON.stringify(response)}`);

    if (!response.ok) {
      console.error(
        `Failed to update organization subscription. Status: ${response.status}`
      );
      return false;
    }

    const result: DataServiceResponse = (await response.json()) as DataServiceResponse;
    return result.success;
  } catch (error) {
    console.error('Error calling data service:', error);
    return false;
  }
};
