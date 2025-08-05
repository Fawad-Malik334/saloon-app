// src/api/products.js
import API_BASE_URL from './config'; // Changed import statement

// Define the base endpoint for products. '/products' is appended directly.
const PRODUCTS_ENDPOINT = `${API_BASE_URL}/products`; // Removed '/api'

const productsApi = {
    /**
     * Fetches all products from the backend.
     * @returns {Promise<Array>} A promise that resolves to an array of product objects.
     * @throws {Error} If the network request fails or the server responds with an error.
     */
    getAllProducts: async () => {
        try {
            const response = await fetch(PRODUCTS_ENDPOINT, {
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
            console.error("Error fetching products:", error);
            throw error;
        }
    },

    /**
     * Adds a new product to the backend.
     * @param {Object} productData - The data for the new product (e.g., { name, image, subProducts: [...] }).
     * @returns {Promise<Object>} A promise that resolves to the newly created product object.
     * @throws {Error} If the network request fails or the server responds with an error.
     */
    addProduct: async (productData) => {
        try {
            const response = await fetch(`${PRODUCTS_ENDPOINT}/admin`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    // 'Authorization': `Bearer YOUR_AUTH_TOKEN`, // Add if authentication is required
                },
                body: JSON.stringify(productData),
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
            console.error("Error adding product:", error);
            throw error;
        }
    },

    /**
     * Edits an existing product in the backend.
     * @param {string} id - The ID of the product to edit.
     * @param {Object} productData - The updated data for the product (e.g., { name, image, subProducts: [...] }).
     * @returns {Promise<Object>} A promise that resolves to the updated product object.
     * @throws {Error} If the network request fails or the server responds with an error.
     */
    editProduct: async (id, productData) => {
        try {
            const response = await fetch(`${PRODUCTS_ENDPOINT}/admin/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    // 'Authorization': `Bearer YOUR_AUTH_TOKEN`, // Add if authentication is required
                },
                body: JSON.stringify(productData),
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
            console.error(`Error editing product with ID ${id}:`, error);
            throw error;
        }
    },

    /**
     * Deletes a product from the backend.
     * @param {string} id - The ID of the product to delete.
     * @returns {Promise<Object>} A promise that resolves to a success message or confirmation.
     * @throws {Error} If the network request fails or the server responds with an error.
     */
    deleteProduct: async (id) => {
        try {
            const response = await fetch(`${PRODUCTS_ENDPOINT}/admin/${id}`, {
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
            return text ? JSON.parse(text) : { message: 'Product deleted successfully' };
        } catch (error) {
            console.error(`Error deleting product with ID ${id}:`, error);
            throw error;
        }
    },
};

export default productsApi;