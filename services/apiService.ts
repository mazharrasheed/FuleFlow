
/**
 * This service is currently a stub for future remote API integration.
 * In a real environment, these would be fetch/axios calls to a backend.
 */
export const apiService = {
  fetchTanks: async () => {
    console.log('API: Fetching tanks...');
    return [];
  },
  saveSale: async (sale: any) => {
    console.log('API: Saving sale...', sale);
    return { success: true };
  },
  syncLocalData: async (data: any) => {
    console.log('API: Syncing data to server...');
    return { success: true };
  }
};
