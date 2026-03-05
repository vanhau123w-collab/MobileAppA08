import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import tw from 'twrnc';
import { useFocusEffect } from '@react-navigation/native';
import { getMyCoupons } from '../services/couponService';

const VoucherScreen = ({ navigation }) => {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchCoupons = async () => {
        setLoading(true);
        try {
            const response = await getMyCoupons();
            if (response.success) {
                setCoupons(response.data);
            }
        } catch (error) {
            console.error('Fetch coupons error:', error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchCoupons();
        }, [])
    );

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    const renderCoupon = ({ item }) => {
        const isExpired = item.expires_at && new Date(item.expires_at) < new Date();
        const displayStatus = isExpired ? 'Đã hết hạn' : 'Sẵn sàng dùng';
        const isFixed = item.discount_type === 'FIXED';

        return (
            <View style={tw`flex-row bg-white overflow-hidden mb-3 rounded-xl shadow-sm border border-gray-100 mx-4 h-28`}>
                <View style={tw`w-1/3 bg-orange-500 justify-center items-center p-2 border-r-2 border-dashed border-white relative`}>
                    <View style={tw`absolute -top-3 -right-3 w-6 h-6 rounded-full bg-gray-50`} />
                    <View style={tw`absolute -bottom-3 -right-3 w-6 h-6 rounded-full bg-gray-50`} />
                    <Ionicons name="ticket" size={32} color="white" style={tw`mb-1`} />
                    <Text style={tw`text-white font-bold text-center`} numberOfLines={1}>
                        {isFixed ? formatCurrency(item.discount_value) : `Giảm ${item.discount_value}%`}
                    </Text>
                </View>
                <View style={tw`flex-1 p-3 justify-between`}>
                    <View>
                        <View style={tw`flex-row justify-between items-start`}>
                            <Text style={tw`text-base font-bold text-gray-800 flex-1 mr-2`} numberOfLines={1}>Mã: {item.code}</Text>
                            <Text style={tw`text-xs px-2 py-0.5 rounded-full ${isExpired ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700'}`}>
                                {displayStatus}
                            </Text>
                        </View>
                        <Text style={tw`text-xs text-gray-500 mt-1`} numberOfLines={2}>
                            Đơn tối thiểu: {formatCurrency(item.min_order_value)}
                        </Text>
                    </View>
                    <View style={tw`flex-row items-center border-t border-gray-100 pt-2`}>
                        <Ionicons name="time-outline" size={14} color="#9CA3AF" style={tw`mr-1`} />
                        <Text style={tw`text-xs text-gray-500`}>HSD: {new Date(item.expires_at).toLocaleDateString()}</Text>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={tw`flex-1 bg-gray-50`}>
            <View style={tw`flex-row items-center p-4 bg-white border-b border-gray-100 shadow-sm z-10`}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={tw`mr-4`}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={tw`text-xl font-bold text-gray-900`}>Kho Voucher</Text>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#F59E0B" style={tw`mt-10`} />
            ) : coupons.length === 0 ? (
                <View style={tw`flex-1 justify-center items-center px-6`}>
                    <Ionicons name="ticket-outline" size={80} color="#D1D5DB" style={tw`mb-4`} />
                    <Text style={tw`text-lg text-gray-500 text-center font-bold`}>Bạn chưa có mã giảm giá</Text>
                    <Text style={tw`text-gray-400 text-center mt-2`}>Đánh giá sản phẩm hoặc mua sắm thêm để nhận voucher nhé!</Text>
                </View>
            ) : (
                <FlatList
                    data={coupons}
                    keyExtractor={item => item.id.toString()}
                    renderItem={renderCoupon}
                    contentContainerStyle={tw`py-4`}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </SafeAreaView>
    );
};

export default VoucherScreen;
