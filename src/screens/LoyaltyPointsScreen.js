import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import tw from 'twrnc';
import { useFocusEffect } from '@react-navigation/native';
import { getLoyaltyPoints, getPointsHistory } from '../services/couponService';

const LoyaltyPointsScreen = ({ navigation }) => {
    const [balance, setBalance] = useState({ current_balance: 0, total_earned: 0 });
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [balanceRes, historyRes] = await Promise.all([
                getLoyaltyPoints(),
                getPointsHistory()
            ]);

            if (balanceRes.success) setBalance(balanceRes.data);
            if (historyRes.success) setHistory(historyRes.data);
        } catch (error) {
            console.error('Fetch points error:', error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [])
    );

    const renderHistoryItem = ({ item }) => {
        const isEarn = item.points > 0;
        return (
            <View style={tw`flex-row justify-between bg-white p-4 mb-2 rounded-xl shadow-sm border border-gray-100 items-center mx-4`}>
                <View style={tw`flex-1 mr-2`}>
                    <Text style={tw`text-base font-bold text-gray-800`}>{item.description || item.transaction_type}</Text>
                    <Text style={tw`text-xs text-gray-400 mt-1`}>
                        {new Date(item.created_at).toLocaleDateString()} {new Date(item.created_at).toLocaleTimeString()}
                    </Text>
                </View>
                <View style={tw`items-end`}>
                    <Text style={tw`text-lg font-bold ${isEarn ? 'text-green-600' : 'text-red-600'}`}>
                        {isEarn ? '+' : ''}{item.points}
                    </Text>
                    <Text style={tw`text-xs text-gray-500`}>điểm</Text>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={tw`flex-1 bg-gray-50`}>
            <View style={tw`flex-row items-center p-4 bg-white border-b border-gray-100`}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={tw`mr-4`}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={tw`text-xl font-bold text-gray-900`}>Kho Điểm Tích Lũy</Text>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#F59E0B" style={tw`mt-10`} />
            ) : (
                <View style={tw`flex-1`}>
                    <View style={tw`bg-orange-500 p-6 items-center shadow-md m-4 rounded-2xl`}>
                        <Text style={tw`text-orange-100 mb-1`}>Điểm hiện tại</Text>
                        <View style={tw`flex-row items-baseline`}>
                            <Text style={tw`text-5xl font-bold text-white mr-2`}>{balance.current_balance}</Text>
                            <Text style={tw`text-white font-bold`}>điểm</Text>
                        </View>
                        <Text style={tw`text-orange-200 text-xs mt-2`}>
                            Đã tích lũy tổng: {balance.total_earned} điểm
                        </Text>
                    </View>

                    <Text style={tw`font-bold text-lg text-gray-800 px-4 mt-2 mb-4`}>Lịch sử điểm</Text>

                    {history.length === 0 ? (
                        <View style={tw`flex-1 justify-center items-center px-6 mt-10`}>
                            <Ionicons name="time-outline" size={60} color="#D1D5DB" style={tw`mb-4`} />
                            <Text style={tw`text-gray-500 text-center`}>Chưa có giao dịch điểm nào.</Text>
                        </View>
                    ) : (
                        <FlatList
                            data={history}
                            keyExtractor={item => item.id.toString()}
                            renderItem={renderHistoryItem}
                            contentContainerStyle={tw`pb-4`}
                            showsVerticalScrollIndicator={false}
                        />
                    )}
                </View>
            )}
        </SafeAreaView>
    );
};

export default LoyaltyPointsScreen;
