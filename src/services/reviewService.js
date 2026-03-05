import apiClient from './apiClient';

export const createReview = async (reviewData) => {
    try {
        const response = await apiClient.post('api/reviews', reviewData);
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : error;
    }
};

export const getProductReviews = async (productId, page = 1, limit = 20) => {
    try {
        const response = await apiClient.get(`api/reviews/product/${productId}`, {
            params: { page, limit }
        });
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : error;
    }
};

export const getMyReviews = async () => {
    try {
        const response = await apiClient.get('api/reviews/my');
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : error;
    }
};
