// src/api/services.js
import API_BASE_URL from './config'; // Changed import statement

// Define the base endpoint for services. '/services' is appended directly.
const SERVICES_ENDPOINT = `${API_BASE_URL}/services`; // Removed '/api'

const servicesApi = {
    /**
     * Fetches all services from the backend.
     * @returns {Promise<Array>} A promise that resolves to an array of service objects.
     * @throws {Error} If the network request fails or the server responds with an error.
     */
    getAllServices: async () => {
        try {
            const response = await fetch(SERVICES_ENDPOINT, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    // 'Authorization': `Bearer YOUR_AUTH_TOKEN`, // Add if authentication is required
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
            console.error("Error fetching services:", error);
            throw error;
        }
    },

    /**
     * Adds a new service to the backend.
     * @param {Object} serviceData - The data for the new service (e.g., { name, image, subServices: [...] }).
     * @returns {Promise<Object>} A promise that resolves to the newly created service object.
     * @throws {Error} If the network request fails or the server responds with an error.
     */
    addService: async (serviceData) => {
        try {
            const response = await fetch(`${SERVICES_ENDPOINT}/admin`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    // 'Authorization': `Bearer YOUR_AUTH_TOKEN`, // Add if authentication is required
                },
                body: JSON.stringify(serviceData),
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
            console.error("Error adding service:", error);
            throw error;
        }
    },

    /**
     * Edits an existing service in the backend.
     * @param {string} id - The ID of the service to edit.
     * @param {Object} serviceData - The updated data for the service (e.g., { name, image, subServices: [...] }).
     * @returns {Promise<Object>} A promise that resolves to the updated service object.
     * @throws {Error} If the network request fails or the server responds with an error.
     */
    editService: async (id, serviceData) => {
        try {
            const response = await fetch(`${SERVICES_ENDPOINT}/admin/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    // 'Authorization': `Bearer YOUR_AUTH_TOKEN`, // Add if authentication is required
                },
                body: JSON.stringify(serviceData),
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
            console.error(`Error editing service with ID ${id}:`, error);
            throw error;
        }
    },

    /**
     * Deletes a service from the backend.
     * @param {string} id - The ID of the service to delete.
     * @returns {Promise<Object>} A promise that resolves to a success message or confirmation.
     * @throws {Error} If the network request fails or the server responds with an error.
     */
    deleteService: async (id) => {
        try {
            const response = await fetch(`${SERVICES_ENDPOINT}/admin/${id}`, {
                method: 'DELETE',
                headers: {
                    // 'Authorization': `Bearer YOUR_AUTH_TOKEN`, // Add if authentication is required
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

            const text = await response.text();
            return text ? JSON.parse(text) : { message: 'Service deleted successfully' };
        } catch (error) {
            console.error(`Error deleting service with ID ${id}:`, error);
            throw error;
        }
    },
};

export default servicesApi;