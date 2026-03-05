import apiClient from './apiClient';

export const getMyCoupons = async () => {
    try {
        const response = await apiClient.get('api/coupons/my');
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : error;
    }
};

export const validateCoupon = async (code, orderAmount) => {
    try {
        const response = await apiClient.post('api/coupons/validate', { code, orderAmount });
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : error;
    }
};

export const getLoyaltyPoints = async () => {
    try {
        const response = await apiClient.get('api/loyalty-points');
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : error;
    }
};

export const getPointsHistory = async () => {
    try {
        const response = await apiClient.get('api/loyalty-points/history');
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : error;
    }
};
