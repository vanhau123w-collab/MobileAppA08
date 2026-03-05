import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import tw from 'twrnc';
import { useFocusEffect } from '@react-navigation/native';
import { getFavorites, toggleFavorite } from '../services/favoriteService';

const FavoriteScreen = ({ navigation }) => {
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchFavorites = async () => {
        setLoading(true);
        try {
            const response = await getFavorites();
            if (response.success) {
                setFavorites(response.data);
            }
        } catch (error) {
            console.error('Fetch favorites error:', error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchFavorites();
        }, [])
    );

    const handleUnlike = async (productId) => {
        try {
            const response = await toggleFavorite(productId);
            if (response.success && !response.data.liked) {
                setFavorites(prev => prev.filter(p => p.id !== productId));
            }
        } catch (error) {
            console.error('Unlike error:', error);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    const renderItem = ({ item }) => (
        <TouchableOpacity
            onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
            style={tw`flex-row bg-white p-4 mb-3 rounded-xl shadow-sm border border-gray-100 items-center mx-4`}
        >
            <Image
                source={{ uri: item.image_url || 'https://via.placeholder.com/150' }}
                style={tw`w-20 h-20 rounded-lg`}
                resizeMode="cover"
            />
            <View style={tw`flex-1 pl-4`}>
                <Text style={tw`text-xs text-orange-600 font-bold mb-1`}>{item.category_name}</Text>
                <Text style={tw`text-base font-bold text-gray-800 mb-1`} numberOfLines={1}>{item.name}</Text>
                <Text style={tw`text-gray-900 font-bold`}>{formatCurrency(item.price)}</Text>
            </View>
            <TouchableOpacity onPress={() => handleUnlike(item.id)} style={tw`p-2`}>
                <Ionicons name="heart" size={24} color="#EF4444" />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={tw`flex-1 bg-gray-50`}>
            <View style={tw`flex-row items-center p-4 bg-white border-b border-gray-100`}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={tw`mr-4`}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={tw`text-xl font-bold text-gray-900`}>Sản phẩm yêu thích</Text>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#F59E0B" style={tw`mt-10`} />
            ) : favorites.length === 0 ? (
                <View style={tw`flex-1 justify-center items-center px-6`}>
                    <Ionicons name="heart-dislike-outline" size={60} color="#D1D5DB" style={tw`mb-4`} />
                    <Text style={tw`text-lg text-gray-500 text-center font-bold`}>Danh sách trống</Text>
                    <Text style={tw`text-gray-400 text-center mt-2`}>Bạn chưa lưu sản phẩm nào vào danh sách yêu thích.</Text>
                </View>
            ) : (
                <FlatList
                    data={favorites}
                    keyExtractor={item => item.id.toString()}
                    renderItem={renderItem}
                    contentContainerStyle={tw`py-4`}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </SafeAreaView>
    );
};

export default FavoriteScreen;
