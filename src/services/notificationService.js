import apiClient from './apiClient';

export const getNotifications = async (params = {}) => {
    try {
        const response = await apiClient.get('api/notifications', { params });
        return response.data;
    } catch (error) {
        console.error('Get notifications error:', error.response?.data || error.message);
        throw error.response ? error.response.data : error;
    }
};

export const markAsRead = async (id) => {
    try {
        const response = await apiClient.put(`api/notifications/${id}/read`);
        return response.data;
    } catch (error) {
        console.error('Mark notification as read error:', error.response?.data || error.message);
        throw error.response ? error.response.data : error;
    }
};
