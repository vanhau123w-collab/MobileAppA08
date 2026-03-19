import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, RefreshControl, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Appbar } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import tw from 'twrnc';
import { getSpendingStats } from '../services/orderService';

const { width } = Dimensions.get('window');

const CashFlowScreen = ({ navigation }) => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchStats = async () => {
        try {
            const data = await getSpendingStats();
            if (data.success && data.data) {
                setStats(data.data);
            }
        } catch (error) {
            console.error('Failed to load spending stats:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchStats();
    };

    const formatVND = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    const StatCard = ({ title, amount, count, color, icon }) => (
        <View style={tw`bg-white rounded-2xl p-4 shadow-sm mb-4 border-l-4 border-${color}-500 flex-row items-center`}>
            <View style={tw`bg-${color}-100 p-3 rounded-full mr-4`}>
                <Ionicons name={icon} size={24} color={tw.color(`${color}-500`)} />
            </View>
            <View style={tw`flex-1`}>
                <Text style={tw`text-gray-500 text-sm mb-1`}>{title}</Text>
                <Text style={tw`text-xl font-bold text-gray-800`}>{formatVND(amount)}</Text>
                <Text style={tw`text-xs text-gray-400 mt-1`}>{count} đơn hàng</Text>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={tw`flex-1 bg-gray-50 text-gray-800`}>
            <Appbar.Header style={tw`bg-white shadow-sm`}>
                <Appbar.BackAction onPress={() => navigation.goBack()} />
                <Appbar.Content title="Thống kê dòng tiền" titleStyle={tw`font-bold text-lg`} />
            </Appbar.Header>

            <ScrollView 
                contentContainerStyle={tw`p-4`}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                {loading && !refreshing ? (
                    <Text style={tw`text-center text-gray-500 mt-10`}>Đang tải dữ liệu...</Text>
                ) : stats ? (
                    <>
                        {/* Total Spent */}
                        <View style={tw`bg-blue-600 rounded-3xl p-6 shadow-md mb-6 items-center`}>
                            <Text style={tw`text-blue-100 text-sm font-medium mb-1`}>Tổng chi tiêu</Text>
                            <Text style={tw`text-3xl font-bold text-white mb-2`}>{formatVND(stats.totalSpent)}</Text>
                            <View style={tw`bg-blue-500/50 px-3 py-1 rounded-full`}>
                                <Text style={tw`text-white text-xs`}>{stats.totalOrders} đơn hàng hoàn tất & đang xử lý</Text>
                            </View>
                        </View>

                        <Text style={tw`text-lg font-bold text-gray-800 mb-4`}>Chi tiết theo trạng thái</Text>

                        <StatCard 
                            title="Đang xử lý (Chờ xác nhận)" 
                            amount={stats.pendingAmount} 
                            count={stats.pendingCount}
                            color="yellow"
                            icon="time-outline"
                        />
                        <StatCard 
                            title="Đang giao hàng" 
                            amount={stats.shippingAmount} 
                            count={stats.shippingCount}
                            color="blue"
                            icon="bicycle-outline"
                        />
                        <StatCard 
                            title="Đã giao thành công" 
                            amount={stats.deliveredAmount} 
                            count={stats.deliveredCount}
                            color="green"
                            icon="checkmark-circle-outline"
                        />
                        <StatCard 
                            title="Đã hủy" 
                            amount={stats.cancelledAmount} 
                            count={stats.cancelledCount}
                            color="red"
                            icon="close-circle-outline"
                        />

                    </>
                ) : (
                    <Text style={tw`text-center text-gray-500 mt-10`}>Không có dữ liệu thống kê.</Text>
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

export default CashFlowScreen;
