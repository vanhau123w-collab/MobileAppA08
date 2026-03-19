import React, { useEffect, useState } from 'react';
import { View, ScrollView, TouchableOpacity, Alert, Image } from 'react-native';
import { Text, ActivityIndicator, Chip, Button, Divider } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import tw from 'twrnc';
import { getOrderById, cancelOrder, updateOrderStatus } from '../services/orderService';

const OrderDetailScreen = ({ route, navigation }) => {
    const { orderId } = route.params;
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [cancelling, setCancelling] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);

    useEffect(() => {
        fetchOrder();
    }, [orderId]);

    const fetchOrder = async () => {
        try {
            const result = await getOrderById(orderId);
            if (result.success) {
                setOrder(result.data);
            } else {
                Alert.alert('Lỗi', 'Không thể tải chi tiết đơn hàng');
                navigation.goBack();
            }
        } catch (error) {
            console.error('Fetch order detail error:', error);
            Alert.alert('Lỗi', 'Có lỗi xảy ra khi tải chi tiết đơn hàng');
            navigation.goBack();
        } finally {
            setLoading(false);
        }
    };

    const handleCancelOrder = () => {
        Alert.alert(
            "Hủy đơn hàng",
            "Bạn có chắc chắn muốn hủy đơn hàng này không?",
            [
                { text: "Không", style: "cancel" },
                {
                    text: "Đồng ý",
                    onPress: async () => {
                        setCancelling(true);
                        try {
                            const result = await cancelOrder(orderId);
                            if (result.success) {
                                Alert.alert("Thành công", "Đã hủy đơn hàng");
                                fetchOrder(); // Reload to update status
                            } else {
                                Alert.alert("Không thể hủy", result.message || "Đơn hàng không thể hủy lúc này");
                            }
                        } catch (error) {
                            console.error('Cancel order error:', error);
                            Alert.alert("Lỗi", error.message || "Có lỗi xảy ra khi hủy đơn hàng");
                        } finally {
                            setCancelling(false);
                        }
                    }
                }
            ]
        );
    };

    const handleMockDelivery = () => {
        Alert.alert(
            "Mô phỏng Giao Hàng",
            "Bạn muốn chuyển đơn này thành ĐÃ GIAO để test tính năng đánh giá?",
            [
                { text: "Hủy", style: "cancel" },
                {
                    text: "Chuyển ĐÃ GIAO",
                    onPress: async () => {
                        setUpdatingStatus(true);
                        try {
                            const result = await updateOrderStatus(orderId, 'DELIVERED');
                            if (result.success) {
                                Alert.alert("Thành công", "Đơn hàng đã được chuyển sang ĐÃ GIAO!");
                                fetchOrder(); // Tải lại chi tiết
                            } else {
                                Alert.alert("Lỗi", result.message || "Không thể cập nhật");
                            }
                        } catch (error) {
                            Alert.alert('Lỗi', 'Có lỗi xảy ra: ' + error.message);
                        } finally {
                            setUpdatingStatus(false);
                        }
                    }
                }
            ]
        );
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
            case 'NEW': return '#3B82F6';
            case 'CONFIRMED': return '#10B981';
            case 'PREPARING': return '#F59E0B';
            case 'SHIPPING': return '#8B5CF6';
            case 'DELIVERED': return '#059669';
            case 'CANCELLED': return '#EF4444';
            case 'CANCEL_REQUESTED': return '#DC2626';
            default: return '#6B7280';
        }
    };

    const getStatusLabel = (status) => {
        switch (status?.toUpperCase()) {
            case 'NEW': return '🆕 Mới đặt';
            case 'CONFIRMED': return '✅ Đã xác nhận';
            case 'PREPARING': return '📦 Đang chuẩn bị hàng';
            case 'SHIPPING': return '🚚 Đang giao hàng';
            case 'DELIVERED': return '✔️ Giao hàng thành công';
            case 'CANCELLED': return '❌ Đã hủy';
            case 'CANCEL_REQUESTED': return '⏳ Đang xét yêu cầu hủy';
            default: return status || 'N/A';
        }
    };

    const canCancel = (order) => {
        return ['PENDING', 'PREPARING'].includes(order.status?.toUpperCase());
    };

    const getCancelButtonLabel = (order) => {
        if (order.status?.toUpperCase() === 'PENDING') return 'Hủy đơn hàng ngay';
        if (order.status?.toUpperCase() === 'PREPARING') return 'Yêu cầu hủy đơn hàng';
        return 'Hủy đơn hàng';
    };

    if (loading) {
        return (
            <SafeAreaView style={tw`flex-1 bg-white justify-center items-center`}>
                <ActivityIndicator size="large" color="#ea580c" />
            </SafeAreaView>
        );
    }

    if (!order) {
        return (
            <SafeAreaView style={tw`flex-1 bg-white justify-center items-center`}>
                <Text style={tw`text-gray-500`}>Không tìm thấy đơn hàng</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={tw`flex-1 bg-gray-50`} edges={['right', 'top', 'left']}>
            <View style={tw`flex-row items-center px-4 py-3 bg-white shadow-sm mb-4`}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={tw`mr-4`}>
                    <Ionicons name="arrow-back" size={24} color="#374151" />
                </TouchableOpacity>
                <Text style={tw`text-lg font-bold text-gray-900`}>Chi tiết đơn hàng #{order.id}</Text>
            </View>

            <ScrollView contentContainerStyle={tw`px-4 pb-24`}>
                {/* Status Card */}
                <View style={[tw`bg-white p-4 rounded-xl shadow-sm mb-4 border-l-4`, { borderLeftColor: getStatusColor(order.status) }]}>
                    <View style={tw`flex-row justify-between items-center mb-2`}>
                        <Text style={tw`text-gray-500`}>Trạng thái đơn hàng</Text>
                        <Chip
                            textStyle={tw`text-xs font-bold text-white`}
                            style={{ backgroundColor: getStatusColor(order.status), height: 24, padding: 0 }}
                        >
                            {getStatusLabel(order.status)}
                        </Chip>
                    </View>
                    <Text style={tw`text-xs text-gray-400`}>Đặt lúc: {formatDate(order.createdAt)}</Text>
                    {order.status?.toUpperCase() === 'CANCELLED' && (
                        <Text style={tw`text-xs text-red-500 mt-1`}>Đơn hàng đã bị hủy</Text>
                    )}
                    {order.status?.toUpperCase() === 'CANCEL_REQUESTED' && (
                        <Text style={tw`text-xs text-orange-500 mt-1`}>Đang chờ shop xét yêu cầu hủy của bạn</Text>
                    )}
                </View>

                {/* Shipping Info */}
                <View style={tw`bg-white p-4 rounded-xl shadow-sm mb-4`}>
                    <Text style={tw`text-base font-bold text-gray-800 mb-3 flex-row items-center`}>
                        <Ionicons name="location-outline" size={18} /> Thông tin nhận hàng
                    </Text>
                    <Text style={tw`text-gray-600 mb-1`}>
                        Họ tên: <Text style={tw`font-semibold text-gray-800`}>
                            {order.shippingAddress?.fullName || order.shippingAddress}
                        </Text>
                    </Text>
                    <Text style={tw`text-gray-600 mb-1`}>
                        Số điện thoại: <Text style={tw`font-semibold text-gray-800`}>
                            {order.shippingAddress?.phoneNumber || order.phoneNumber || '-'}
                        </Text>
                    </Text>
                    <Text style={tw`text-gray-600 mb-1`}>
                        Địa chỉ: <Text style={tw`font-semibold text-gray-800`}>
                            {order.shippingAddress?.address
                                ? `${order.shippingAddress.address}, ${order.shippingAddress.ward || '', order.shippingAddress.district || ''}, ${order.shippingAddress.city || ''}`
                                : (typeof order.shippingAddress === 'string' ? order.shippingAddress : '-')
                            }
                        </Text>
                    </Text>
                    {order.note && (
                        <Text style={tw`text-gray-600 italic mt-2`}>Ghi chú: {order.note}</Text>
                    )}
                </View>

                {/* Order Items */}
                <View style={tw`bg-white p-4 rounded-xl shadow-sm mb-4`}>
                    <Text style={tw`text-base font-bold text-gray-800 mb-3`}>Sản phẩm ({order.items?.length || 0})</Text>
                    {order.items?.map((item, index) => (
                        <View key={index} style={tw`flex-row mb-4 border-b border-gray-50 pb-4 last:border-0 last:pb-0`}>
                            <Image
                                source={{ uri: item.productImage || 'https://via.placeholder.com/100' }}
                                style={tw`w-16 h-16 rounded-md mr-3`}
                                resizeMode="cover"
                            />
                            <View style={tw`flex-1`}>
                                <Text style={tw`font-medium text-gray-800 text-sm mb-1`} numberOfLines={2}>{item.productName}</Text>
                                <View style={tw`flex-row justify-between items-center`}>
                                    <Text style={tw`text-gray-500 text-xs`}>x{item.quantity}</Text>
                                    <Text style={tw`text-orange-600 font-bold`}>{formatCurrency(item.price)}</Text>
                                </View>
                                {order.status?.toUpperCase() === 'DELIVERED' && (
                                    <TouchableOpacity
                                        onPress={() => navigation.navigate('Review', {
                                            productId: item.productId,
                                            orderId: order.id,
                                            productName: item.productName
                                        })}
                                        style={tw`mt-2 bg-orange-100 py-1.5 px-3 rounded-full self-start`}
                                    >
                                        <Text style={tw`text-orange-600 text-xs font-bold`}>Đánh giá sản phẩm</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    ))}
                </View>

                {/* Order Summary */}
                <View style={tw`bg-white p-4 rounded-xl shadow-sm mb-4`}>
                    <Text style={tw`text-base font-bold text-gray-800 mb-3`}>Tổng kết đơn hàng</Text>

                    <View style={tw`flex-row justify-between mb-2`}>
                        <Text style={tw`text-gray-500`}>Tạm tính</Text>
                        <Text style={tw`font-medium`}>{formatCurrency(parseFloat(order.totalAmount) + (order.discountAmount || 0))}</Text>
                    </View>

                    {order.couponCode && (
                        <View style={tw`flex-row justify-between mb-2`}>
                            <Text style={tw`text-gray-500`}>Voucher ({order.couponCode})</Text>
                            <Text style={tw`text-green-600 font-medium`}>- {formatCurrency(order.discountAmount - (order.pointsUsed || 0))}</Text>
                        </View>
                    )}

                    {order.pointsUsed > 0 && (
                        <View style={tw`flex-row justify-between mb-2`}>
                            <Text style={tw`text-gray-500`}>Dùng điểm tích lũy</Text>
                            <Text style={tw`text-green-600 font-medium`}>- {formatCurrency(order.pointsUsed)}</Text>
                        </View>
                    )}

                    <View style={tw`flex-row justify-between mb-2 pt-2 border-t border-gray-100`}>
                        <Text style={tw`text-gray-500`}>Phương thức thanh toán</Text>
                        <Text style={[tw`font-medium text-right`, { maxWidth: '50%' }]}>{order.paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng' : order.paymentMethod}</Text>
                    </View>

                    <View style={tw`flex-row justify-between mt-2 pt-2 border-t border-gray-100`}>
                        <Text style={tw`text-lg font-bold text-gray-900`}>Tổng cộng</Text>
                        <Text style={tw`text-xl font-bold text-orange-600`}>{formatCurrency(order.totalAmount)}</Text>
                    </View>
                </View>

                {/* DEV MOCK BUTTON: FORCE DELIVERED */}
                {order.status?.toUpperCase() !== 'DELIVERED' && order.status?.toUpperCase() !== 'CANCELLED' && (
                    <Button
                        mode="contained"
                        onPress={handleMockDelivery}
                        loading={updatingStatus}
                        disabled={updatingStatus}
                        style={tw`bg-green-600 mt-2`}
                        icon="check-circle-outline"
                    >
                        [TEST] Mô phỏng ĐÃ GIAO
                    </Button>
                )}

                {/* Cancel Button */}
                {canCancel(order) && (
                    <Button
                        mode="outlined"
                        onPress={handleCancelOrder}
                        loading={cancelling}
                        disabled={cancelling}
                        style={tw`border-red-500 mt-2`}
                        labelStyle={tw`text-red-500 font-bold`}
                        icon={order.status?.toUpperCase() === 'PREPARING' ? 'alert-circle-outline' : 'close-circle-outline'}
                    >
                        {getCancelButtonLabel(order)}
                    </Button>
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

export default OrderDetailScreen;
