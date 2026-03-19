import React, { useEffect } from 'react';
import { View, FlatList, Image, TouchableOpacity, Alert } from 'react-native';
import { Text, IconButton, Divider, Button } from 'react-native-paper';
import { useSelector, useDispatch } from 'react-redux';
import { removeFromCart, updateQuantity, loadCartFromStorage } from '../store/slices/cartSlice';
import tw from 'twrnc';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

const CartScreen = ({ navigation }) => {
    const dispatch = useDispatch();
    const { items, totalAmount } = useSelector((state) => state.cart);

    useEffect(() => {
        dispatch(loadCartFromStorage());
    }, [dispatch]);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    const handleUpdateQuantity = (id, quantity) => {
        if (quantity < 1) {
            Alert.alert(
                "Xóa sản phẩm",
                "Bạn có chắc muốn xóa sản phẩm này khỏi giỏ hàng?",
                [
                    { text: "Hủy", style: "cancel" },
                    { text: "Xóa", onPress: () => dispatch(removeFromCart(id)) }
                ]
            );
        } else {
            dispatch(updateQuantity({ id, quantity }));
        }
    };

    const handleRemoveItem = (id) => {
        Alert.alert(
            "Xóa sản phẩm",
            "Bạn có chắc muốn xóa sản phẩm này khỏi giỏ hàng?",
            [
                { text: "Hủy", style: "cancel" },
                { text: "Xóa", onPress: () => dispatch(removeFromCart(id)) }
            ]
        );
    };

    const renderItem = ({ item }) => (
        <View style={tw`bg-white p-4 mb-2 flex-row items-center shadow-sm`}>
            <Image
                source={{ uri: item.imageUrl || 'https://via.placeholder.com/150' }}
                style={tw`w-20 h-20 rounded-md mr-4`}
                resizeMode="cover"
            />
            <View style={tw`flex-1`}>
                <Text style={tw`font-bold text-gray-800 text-base mb-1`} numberOfLines={1}>{item.name}</Text>
                <Text style={tw`text-orange-600 font-bold mb-2`}>{formatCurrency(item.price)}</Text>

                <View style={tw`flex-row items-center justify-between`}>
                    <View style={tw`flex-row items-center border border-gray-300 rounded-md`}>
                        <TouchableOpacity
                            onPress={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                            style={tw`p-1 px-3 border-r border-gray-300`}
                        >
                            <Text style={tw`font-bold text-gray-600`}>-</Text>
                        </TouchableOpacity>
                        <Text style={[tw`mx-3 font-semibold text-gray-800 text-center`, { minWidth: 20 }]}>{item.quantity}</Text>
                        <TouchableOpacity
                            onPress={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                            style={tw`p-1 px-3 border-l border-gray-300`}
                        >
                            <Text style={tw`font-bold text-gray-600`}>+</Text>
                        </TouchableOpacity>
                    </View>
                    <TouchableOpacity onPress={() => handleRemoveItem(item.id)}>
                        <Ionicons name="trash-outline" size={24} color="#EF4444" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={tw`flex-1 bg-gray-50`} edges={['top', 'left', 'right']}>
            <StatusBar style="dark" />

            {/* Header */}
            <View style={tw`bg-white px-4 py-3 flex-row items-center shadow-sm z-10`}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={tw`mr-4`}>
                    <Ionicons name="arrow-back" size={24} color="#374151" />
                </TouchableOpacity>
                <Text style={tw`text-lg font-bold text-gray-900`}>Giỏ hàng của bạn</Text>
            </View>

            {items.length === 0 ? (
                <View style={tw`flex-1 justify-center items-center p-6`}>
                    <Ionicons name="cart-outline" size={80} color="#D1D5DB" />
                    <Text style={tw`text-gray-500 text-lg mt-4 mb-6 text-center`}>Giỏ hàng của bạn đang trống</Text>
                    <Button
                        mode="contained"
                        onPress={() => navigation.navigate('Home')}
                        style={tw`bg-orange-500 rounded-lg`}
                        contentStyle={tw`py-1 px-4`}
                    >
                        Tiếp tục mua sắm
                    </Button>
                </View>
            ) : (
                <>
                    <FlatList
                        data={items}
                        renderItem={renderItem}
                        keyExtractor={item => item.id.toString()}
                        contentContainerStyle={tw`pb-24 pt-2`}
                        showsVerticalScrollIndicator={false}
                    />

                    {/* Footer - Total & Checkout */}
                    <View style={tw`absolute bottom-0 left-0 right-0 bg-white shadow-lg p-4 border-t border-gray-100`}>
                        <View style={tw`flex-row justify-between items-center mb-4`}>
                            <Text style={tw`text-gray-500`}>Tổng cộng:</Text>
                            <Text style={tw`text-xl font-bold text-orange-600`}>{formatCurrency(totalAmount)}</Text>
                        </View>
                        <TouchableOpacity
                            style={tw`bg-orange-600 py-3.5 rounded-xl items-center shadow-md`}
                            onPress={() => navigation.navigate('Checkout')}
                        >
                            <Text style={tw`text-white font-bold text-base uppercase tracking-wide`}>Tiến hành đặt hàng</Text>
                        </TouchableOpacity>
                    </View>
                </>
            )}
        </SafeAreaView>
    );
};

export default CartScreen;
