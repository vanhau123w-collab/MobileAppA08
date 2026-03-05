import React, { useEffect, useState } from 'react';
import { View, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { Text, ActivityIndicator, Chip } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import tw from 'twrnc';
import { getMyOrders } from '../services/orderService';
import { useIsFocused } from '@react-navigation/native';

const OrderHistoryScreen = ({ navigation }) => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const isFocused = useIsFocused();

    const fetchOrders = async () => {
        try {
            const result = await getMyOrders();
            if (result.success) {
                setOrders(result.data);
            }
        } catch (error) {
            console.error('Fetch orders error:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        if (isFocused) {
            fetchOrders();
        }
    }, [isFocused]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchOrders();
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    };

    const getStatusColor = (status) => {
        switch (status?.toUpperCase()) {
            case 'NEW': return '#3B82F6';           // Blue
            case 'CONFIRMED': return '#10B981';     // Emerald
            case 'PREPARING': return '#F59E0B';     // Amber
            case 'SHIPPING': return '#8B5CF6';      // Violet
            case 'DELIVERED': return '#059669';     // Green
            case 'CANCELLED': return '#EF4444';     // Red
            case 'CANCEL_REQUESTED': return '#DC2626'; // Dark Red
            default: return '#6B7280';              // Gray
        }
    };

    const getStatusLabel = (status) => {
        switch (status?.toUpperCase()) {
            case 'NEW': return '🆕 Mới đặt';
            case 'CONFIRMED': return '✅ Đã xác nhận';
            case 'PREPARING': return '📦 Đang chuẩn bị';
            case 'SHIPPING': return '🚚 Đang giao hàng';
            case 'DELIVERED': return '✔️ Đã giao thành công';
            case 'CANCELLED': return '❌ Đã hủy';
            case 'CANCEL_REQUESTED': return '⏳ Đang xét hủy';
            default: return status || 'N/A';
        }
    };

    const renderOrderItem = ({ item }) => (
        <TouchableOpacity
            style={tw`bg-white p-4 rounded-xl mb-3 shadow-sm border border-gray-100`}
            onPress={() => navigation.navigate('OrderDetail', { orderId: item.id })}
        >
            <View style={tw`flex-row justify-between items-start mb-2`}>
                <View>
                    <Text style={tw`font-bold text-gray-800 text-base`}>Đơn hàng #{item.id}</Text>
                    <Text style={tw`text-gray-500 text-xs`}>{formatDate(item.createdAt)}</Text>
                </View>
                <Chip
                    textStyle={tw`text-xs font-bold text-white`}
                    style={{ backgroundColor: getStatusColor(item.status), height: 24, padding: 0 }}
                >
                    {getStatusLabel(item.status)}
                </Chip>
            </View>

            <View style={tw`flex-row justify-between items-center mt-2`}>
                <View>
                    <Text style={tw`text-gray-600 text-sm`}>Tổng tiền:</Text>
                    <Text style={tw`text-orange-600 font-bold text-base`}>{formatCurrency(item.totalAmount)}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </View>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={tw`flex-1 justify-center items-center bg-gray-50`}>
                <ActivityIndicator size="large" color="#F97316" />
            </View>
        );
    }

    return (
        <SafeAreaView style={tw`flex-1 bg-gray-50`} edges={['right', 'top', 'left']}>
            <View style={tw`flex-row items-center px-4 py-3 bg-white shadow-sm mb-4`}>
                <TouchableOpacity onPress={() => navigation.navigate('Home')} style={tw`mr-4`}>
                    <Ionicons name="arrow-back" size={24} color="#374151" />
                </TouchableOpacity>
                <Text style={tw`text-lg font-bold text-gray-900`}>Lịch sử đơn hàng</Text>
            </View>

            {orders.length === 0 ? (
                <View style={tw`flex-1 justify-center items-center p-6`}>
                    <Ionicons name="receipt-outline" size={80} color="#D1D5DB" />
                    <Text style={tw`text-gray-500 text-lg mt-4 text-center`}>Bạn chưa có đơn hàng nào</Text>
                </View>
            ) : (
                <FlatList
                    data={orders}
                    renderItem={renderOrderItem}
                    keyExtractor={item => item.id.toString()}
                    contentContainerStyle={tw`px-4 pb-4`}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#F97316']} />
                    }
                />
            )}
        </SafeAreaView>
    );
};

export default OrderHistoryScreen;
