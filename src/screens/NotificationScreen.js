import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Appbar } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import tw from 'twrnc';
import { getNotifications, markAsRead } from '../services/notificationService';

const NotificationScreen = ({ navigation }) => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchNotifications = async () => {
        try {
            const data = await getNotifications();
            if (data.success && data.data) {
                setNotifications(data.data);
            }
        } catch (error) {
            console.error('Failed to load notifications:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchNotifications();
    };

    const handleReadNotification = async (item) => {
        if (!item.isRead) {
            try {
                await markAsRead(item.id || item._id);
                // Update local state
                setNotifications((prev) => 
                    prev.map((n) => (n.id === item.id || n._id === item._id) ? { ...n, isRead: true } : n)
                );
            } catch (error) {
                console.error('Error marking as read:', error);
            }
        }
        
        // Navigate based on type
        if (item.data && item.data.orderId) {
             navigation.navigate('OrderDetail', { orderId: item.data.orderId });
        }
    };

    const renderItem = ({ item }) => (
        <TouchableOpacity 
            style={tw`flex-row p-4 border-b border-gray-100 ${item.isRead ? 'bg-white' : 'bg-blue-50'}`}
            onPress={() => handleReadNotification(item)}
        >
            <View style={tw`bg-blue-100 p-3 rounded-full h-12 w-12 items-center justify-center mr-4`}>
                <Ionicons name="notifications-outline" size={24} color={tw.color('blue-600')} />
            </View>
            <View style={tw`flex-1`}>
                <Text style={tw`text-base font-semibold text-gray-800 mb-1`}>{item.title}</Text>
                <Text style={tw`text-sm text-gray-600 mb-2 leading-5`}>{item.body}</Text>
                <Text style={tw`text-xs text-gray-400`}>
                    {item.createdAt ? new Date(item.createdAt).toLocaleString('vi-VN') : ''}
                </Text>
            </View>
            {!item.isRead && (
                <View style={tw`w-3 h-3 bg-blue-600 rounded-full mt-2 ml-2`} />
            )}
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={tw`flex-1 bg-white text-gray-800`}>
            <Appbar.Header style={tw`bg-white shadow-sm`}>
                <Appbar.BackAction onPress={() => navigation.goBack()} />
                <Appbar.Content title="Thông báo" titleStyle={tw`font-bold text-lg`} />
            </Appbar.Header>

            {loading && !refreshing ? (
                <Text style={tw`text-center text-gray-500 mt-10`}>Đang tải thông báo...</Text>
            ) : notifications.length > 0 ? (
                <FlatList
                    data={notifications}
                    keyExtractor={(item) => String(item.id || item._id)}
                    renderItem={renderItem}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    contentContainerStyle={tw`pb-6`}
                />
            ) : (
                <View style={tw`flex-1 justify-center items-center p-6`}>
                    <Ionicons name="notifications-off-outline" size={64} color={tw.color('gray-300')} />
                    <Text style={tw`text-gray-500 mt-4 text-center`}>Bạn chưa có thông báo nào.</Text>
                </View>
            )}
        </SafeAreaView>
    );
};

export default NotificationScreen;
