import apiClient from './apiClient';

export const createOrder = async (orderData) => {
    try {
        const response = await apiClient.post('api/orders', orderData);
        return response.data;
    } catch (error) {
        console.error('Create order error:', error.response?.data || error.message);
        throw error.response ? error.response.data : error;
    }
};

// GET /api/orders - lấy danh sách đơn hàng của user hiện tại (yêu cầu JWT)
export const getMyOrders = async (params = {}) => {
    try {
        const response = await apiClient.get('api/orders', { params });
        return response.data;
    } catch (error) {
        console.error('Get my orders error:', error.response?.data || error.message);
        throw error.response ? error.response.data : error;
    }
};

export const getOrderById = async (id) => {
    try {
        const response = await apiClient.get(`api/orders/${id}`);
        return response.data;
    } catch (error) {
        console.error('Get order detail error:', error.response?.data || error.message);
        throw error.response ? error.response.data : error;
    }
};

// POST /api/orders/:orderId/cancel - hủy đơn hàng
export const cancelOrder = async (id) => {
    try {
        const response = await apiClient.post(`api/orders/${id}/cancel`);
        return response.data;
    } catch (error) {
        console.error('Cancel order error:', error.response?.data || error.message);
        throw error.response ? error.response.data : error;
    }
};

// GET /api/orders/stats - thống kê đơn hàng
export const getOrderStats = async () => {
    try {
        const response = await apiClient.get('api/orders/stats');
        return response.data;
    } catch (error) {
        console.error('Get order stats error:', error.response?.data || error.message);
        throw error.response ? error.response.data : error;
    }
};

// PUT /api/orders/:id/dev-status - cập nhật trạng thái đơn hàng (dev/test)
export const updateOrderStatus = async (id, status) => {
    try {
        const response = await apiClient.put(`api/orders/${id}/dev-status`, { status });
        return response.data;
    } catch (error) {
        console.error('Update order status error:', error.response?.data || error.message);
        throw error.response ? error.response.data : error;
    }
};

// GET /api/orders/spending-stats - thống kê dòng tiền
export const getSpendingStats = async () => {
    try {
        const response = await apiClient.get('api/orders/spending-stats');
        return response.data;
    } catch (error) {
        console.error('Get spending stats error:', error.response?.data || error.message);
        throw error.response ? error.response.data : error;
    }
};

