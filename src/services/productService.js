import apiClient from './apiClient';

export const getProducts = async (params = {}) => {
    try {
        const response = await apiClient.get('api/products', { params });
        return response.data;
    } catch (error) {
        console.error('Get products error:', error.response?.data || error.message);
        throw error.response ? error.response.data : error;
    }
};

export const getProductCategories = async () => {
    try {
        const response = await apiClient.get('api/products/categories');
        return response.data;
    } catch (error) {
        console.error('Get categories error:', error.response?.data || error.message);
        throw error.response ? error.response.data : error;
    }
};

export const getCategoriesWithProducts = async () => {
    try {
        const response = await apiClient.get('api/products/categories-with-products');
        return response.data;
    } catch (error) {
        console.error('Get categories with products error:', error.response?.data || error.message);
        throw error.response ? error.response.data : error;
    }
};

export const getBestSellers = async (limit = 10) => {
    try {
        const response = await apiClient.get('api/products/bestsellers', { params: { limit } });
        return response.data;
    } catch (error) {
        console.error('Get best sellers error:', error.response?.data || error.message);
        throw error.response ? error.response.data : error;
    }
};

export const getDiscountedProducts = async (limit = 20) => {
    try {
        const response = await apiClient.get('api/products/discounted', { params: { limit } });
        return response.data;
    } catch (error) {
        console.error('Get discounted products error:', error.response?.data || error.message);
        throw error.response ? error.response.data : error;
    }
};

export const getProductById = async (id) => {
    try {
        const response = await apiClient.get(`api/products/${id}`);
        return response.data;
    } catch (error) {
        console.error('Get product details error:', error.response?.data || error.message);
        throw error.response ? error.response.data : error;
    }
};

export const getSimilarProducts = async (id, limit = 5) => {
    try {
        const response = await apiClient.get(`api/products/${id}/similar`, { params: { limit } });
        return response.data;
    } catch (error) {
        console.error('Get similar products error:', error.response?.data || error.message);
        throw error.response ? error.response.data : error;
    }
};

export const trackProductView = async (id) => {
    try {
        const response = await apiClient.post(`api/products/${id}/view`);
        return response.data;
    } catch (error) {
        console.error('Track product view error:', error.response?.data || error.message);
        throw error.response ? error.response.data : error;
    }
};

export const getRecentlyViewed = async (limit = 10) => {
    try {
        const response = await apiClient.get(`api/products/recently-viewed`, { params: { limit } });
        return response.data;
    } catch (error) {
        console.error('Get recently viewed error:', error.response?.data || error.message);
        throw error.response ? error.response.data : error;
    }
};
