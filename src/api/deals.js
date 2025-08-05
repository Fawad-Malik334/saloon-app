// src/api/deals.js
import API_BASE_URL from './config';

// Change this line back to include '/api' if your backend uses it
const DEALS_ENDPOINT = `${API_BASE_URL}/api/deals`; // <<< CHANGE THIS LINE

const dealsApi = {
    /**
     * Fetches all deals from the backend.
     */
    getAllDeals: async () => {
        try {
            const response = await fetch(DEALS_ENDPOINT, { // This will now correctly target http://your-backend-ip/api/deals
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    // 'Authorization': `Bearer YOUR_AUTH_TOKEN`,
                },
            });

            if (!response.ok) {
                const errorBody = await response.text();
                let errorMessage = `HTTP error! status: ${response.status}`;
                try {
                    const errorJson = JSON.parse(errorBody);
                    errorMessage = errorJson.message || errorMessage;
                } catch (e) {
                    errorMessage = `${errorMessage}, response: ${errorBody}`;
                }
                throw new Error(errorMessage);
            }

            const data = await response.json();
            return data;
        } catch (error) {
            console.error("Error fetching deals:", error);
            throw error;
        }
    },

    /**
     * Adds a new deal to the backend.
     */
    addDeal: async (dealData) => {
        // This will now correctly target http://your-backend-ip/api/deals/admin
        const response = await fetch(`${DEALS_ENDPOINT}/admin`, { // No change here, as it concatenates DEALS_ENDPOINT
            method: 'POST',
            // ...
        });
        // ...
    },

    /**
     * Edits an existing deal in the backend.
     */
    editDeal: async (id, dealData) => {
        // This will now correctly target http://your-backend-ip/api/deals/admin/:id
        const response = await fetch(`${DEALS_ENDPOINT}/admin/${id}`, { // No change here
            method: 'PUT',
            // ...
        });
        // ...
    },

    /**
     * Deletes a deal from the backend.
     */
    deleteDeal: async (id) => {
        // This will now correctly target http://your-backend-ip/api/deals/admin/:id
        const response = await fetch(`${DEALS_ENDPOINT}/admin/${id}`, { // No change here
                method: 'DELETE',
            // ...
        });
        // ...
    },
};

export default dealsApi;