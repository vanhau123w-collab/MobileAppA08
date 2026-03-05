import apiClient from './apiClient';

export const toggleFavorite = async (productId) => {
    try {
        const response = await apiClient.post(`api/favorites/${productId}`);
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : error;
    }
};

export const getFavorites = async () => {
    try {
        const response = await apiClient.get('api/favorites');
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : error;
    }
};

export const checkFavoriteStatus = async (productId) => {
    try {
        const response = await apiClient.get(`api/favorites/${productId}/status`);
        return response.data;
    } catch (error) {
        // If not authenticated or error, default to false
        return { success: true, data: { isLiked: false } };
    }
};
