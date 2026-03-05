import React, { useState } from 'react';
import { View, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { Text, TextInput, Button, RadioButton, Divider } from 'react-native-paper';
import { useSelector, useDispatch } from 'react-redux';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import tw from 'twrnc';
import { createOrder } from '../services/orderService';
import { clearCart } from '../store/slices/cartSlice';
import { validateCoupon, getLoyaltyPoints } from '../services/couponService';

const CheckoutScreen = ({ navigation }) => {
    const dispatch = useDispatch();
    const { items, totalAmount } = useSelector((state) => state.cart);
    const { user } = useSelector((state) => state.auth);

    // Shipping address fields (object thay vì string để đúng với backend API)
    const [address, setAddress] = useState('');
    const [ward, setWard] = useState('');
    const [district, setDistrict] = useState('');
    const [city, setCity] = useState('');
    const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || '');
    const [note, setNote] = useState('');
    const [loading, setLoading] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('COD');

    // Voucher & Points
    const [couponCode, setCouponCode] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [couponError, setCouponError] = useState('');
    const [validatingCoupon, setValidatingCoupon] = useState(false);

    const [userPoints, setUserPoints] = useState(0);
    const [usePoints, setUsePoints] = useState(false);
    const [pointsToUse, setPointsToUse] = useState(0);

    // Fetch points on load
    React.useEffect(() => {
        const fetchPoints = async () => {
            try {
                const res = await getLoyaltyPoints();
                if (res.success) {
                    setUserPoints(res.data.current_balance);
                }
            } catch (error) {
                console.error('Fetch points err:', error);
            }
        };
        fetchPoints();
    }, []);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    const handleApplyCoupon = async () => {
        if (!couponCode) return;
        setValidatingCoupon(true);
        setCouponError('');
        try {
            const res = await validateCoupon(couponCode, totalAmount);
            if (res.success && res.data.isValid) {
                setAppliedCoupon(res.data);
            } else {
                setCouponError(res.message || 'Mã giảm giá không hợp lệ');
                setAppliedCoupon(null);
            }
        } catch (error) {
            setCouponError(error.message || 'Lỗi kiểm tra mã');
            setAppliedCoupon(null);
        } finally {
            setValidatingCoupon(false);
        }
    };

    const toggleUsePoints = () => {
        if (!usePoints) {
            // Calculate max points can use (up to remaining total amount)
            let remainingAmount = totalAmount - (appliedCoupon?.discountAmount || 0);
            let pointsCanUse = Math.min(userPoints, remainingAmount);
            setPointsToUse(pointsCanUse > 0 ? pointsCanUse : 0);
        } else {
            setPointsToUse(0);
        }
        setUsePoints(!usePoints);
    };

    // Calculate final total
    const discountFromCoupon = appliedCoupon?.discountAmount || 0;
    const discountFromPoints = pointsToUse; // 1 point = 1 VND
    const finalAmount = Math.max(0, totalAmount - discountFromCoupon - discountFromPoints);

    const handlePlaceOrder = async () => {
        // Validate required shipping fields
        if (!phoneNumber || !address || !ward || !district || !city) {
            Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin địa chỉ giao hàng');
            return;
        }

        // Validate phone number format
        if (!/^[0-9]{10}$/.test(phoneNumber)) {
            Alert.alert('Lỗi', 'Số điện thoại phải gồm 10 chữ số');
            return;
        }

        if (items.length === 0) {
            Alert.alert('Lỗi', 'Giỏ hàng trống');
            return;
        }

        setLoading(true);
        try {
            // Đúng cấu trúc mà backend validation yêu cầu
            const orderData = {
                items: items.map(item => ({
                    productId: item.id,
                    productName: item.name,   // bắt buộc theo backend validator
                    price: item.price,
                    quantity: item.quantity
                })),
                shippingAddress: {            // phải là object, không phải string
                    fullName: user?.fullName || '',
                    phoneNumber,
                    address,
                    ward,
                    district,
                    city,
                },
                paymentMethod,
                note: note || undefined,
                couponCode: appliedCoupon ? couponCode : undefined,
                pointsToUse: usePoints ? pointsToUse : undefined
            };

            const result = await createOrder(orderData);

            if (result.success) {
                dispatch(clearCart());
                Alert.alert(
                    'Đặt hàng thành công',
                    'Cảm ơn bạn đã mua hàng. Đơn hàng của bạn đang được xử lý.',
                    [
                        {
                            text: 'Xem đơn hàng',
                            onPress: () => navigation.replace('OrderHistory')
                        },
                        {
                            text: 'Về trang chủ',
                            onPress: () => navigation.navigate('Home')
                        }
                    ]
                );
            } else {
                Alert.alert('Lỗi', result.message || 'Đặt hàng thất bại');
            }
        } catch (error) {
            console.error('Order error:', error);
            Alert.alert('Lỗi', error.message || 'Có lỗi xảy ra khi đặt hàng');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={tw`flex-1 bg-gray-50`} edges={['right', 'top', 'left']}>
            <View style={tw`flex-row items-center px-4 py-3 bg-white shadow-sm`}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={tw`mr-4`}>
                    <Ionicons name="arrow-back" size={24} color="#374151" />
                </TouchableOpacity>
                <Text style={tw`text-lg font-bold text-gray-900`}>Thanh toán</Text>
            </View>

            <ScrollView contentContainerStyle={tw`p-4 pb-24`}>
                {/* Shipping Info */}
                <View style={tw`bg-white p-4 rounded-xl shadow-sm mb-4`}>
                    <Text style={tw`text-base font-bold text-gray-800 mb-3`}>
                        📍 Thông tin giao hàng
                    </Text>

                    <TextInput
                        label="Họ tên người nhận"
                        value={user?.fullName}
                        mode="outlined"
                        disabled
                        style={tw`mb-3 bg-gray-100`}
                    />

                    <TextInput
                        label="Số điện thoại *"
                        value={phoneNumber}
                        onChangeText={setPhoneNumber}
                        mode="outlined"
                        keyboardType="phone-pad"
                        style={tw`mb-3 bg-white`}
                        outlineColor="#E5E7EB"
                        activeOutlineColor="#F97316"
                        maxLength={10}
                    />

                    <TextInput
                        label="Số nhà, tên đường *"
                        value={address}
                        onChangeText={setAddress}
                        mode="outlined"
                        style={tw`mb-3 bg-white`}
                        outlineColor="#E5E7EB"
                        activeOutlineColor="#F97316"
                        placeholder="VD: 123 Đường Lê Lợi"
                    />

                    <View style={tw`flex-row gap-3 mb-3`}>
                        <TextInput
                            label="Phường/Xã *"
                            value={ward}
                            onChangeText={setWard}
                            mode="outlined"
                            style={[tw`bg-white`, { flex: 1 }]}
                            outlineColor="#E5E7EB"
                            activeOutlineColor="#F97316"
                        />
                        <TextInput
                            label="Quận/Huyện *"
                            value={district}
                            onChangeText={setDistrict}
                            mode="outlined"
                            style={[tw`bg-white`, { flex: 1 }]}
                            outlineColor="#E5E7EB"
                            activeOutlineColor="#F97316"
                        />
                    </View>

                    <TextInput
                        label="Tỉnh/Thành phố *"
                        value={city}
                        onChangeText={setCity}
                        mode="outlined"
                        style={tw`mb-3 bg-white`}
                        outlineColor="#E5E7EB"
                        activeOutlineColor="#F97316"
                        placeholder="VD: Hà Nội"
                    />

                    <TextInput
                        label="Ghi chú (tùy chọn)"
                        value={note}
                        onChangeText={setNote}
                        mode="outlined"
                        style={tw`bg-white`}
                        outlineColor="#E5E7EB"
                        activeOutlineColor="#F97316"
                    />
                </View>

                {/* Payment Method */}
                <View style={tw`bg-white p-4 rounded-xl shadow-sm mb-4`}>
                    <Text style={tw`text-base font-bold text-gray-800 mb-2`}>Phương thức thanh toán</Text>
                    <RadioButton.Group onValueChange={newValue => setPaymentMethod(newValue)} value={paymentMethod}>
                        <View style={tw`flex-row items-center py-2 border-b border-gray-100`}>
                            <RadioButton value="COD" color="#F97316" />
                            <Ionicons name="cash-outline" size={24} color="#F97316" style={tw`mr-3 ml-2`} />
                            <Text>Thanh toán khi nhận hàng (COD)</Text>
                        </View>
                        <View style={tw`flex-row items-center py-2 opacity-50`}>
                            <RadioButton value="ONLINE" disabled />
                            <Ionicons name="card-outline" size={24} color="#6B7280" style={tw`mr-3 ml-2`} />
                            <Text>Ví điện tử / Thẻ (Sắp ra mắt)</Text>
                        </View>
                    </RadioButton.Group>
                </View>

                {/* Vouchers & Points */}
                <View style={tw`bg-white p-4 rounded-xl shadow-sm mb-4`}>
                    <Text style={tw`text-base font-bold text-gray-800 mb-2`}>Khuyến mãi & Điểm thưởng</Text>

                    <View style={tw`flex-row mb-2`}>
                        <TextInput
                            label="Nhập mã voucher"
                            value={couponCode}
                            onChangeText={(text) => {
                                setCouponCode(text);
                                setCouponError('');
                                if (text === '') setAppliedCoupon(null);
                            }}
                            autoCapitalize="characters"
                            mode="outlined"
                            style={tw`bg-white flex-1 mr-2 h-12`}
                            outlineColor="#E5E7EB"
                            activeOutlineColor="#F97316"
                        />
                        <Button
                            mode="contained"
                            onPress={handleApplyCoupon}
                            loading={validatingCoupon}
                            disabled={!couponCode || validatingCoupon}
                            style={tw`bg-orange-600 justify-center rounded-lg`}
                        >
                            Áp dụng
                        </Button>
                    </View>

                    {couponError ? <Text style={tw`text-red-500 text-xs mb-2`}>{couponError}</Text> : null}
                    {appliedCoupon ? (
                        <View style={tw`bg-green-50 p-2 rounded flex-row items-center justify-between mb-3 border border-green-100`}>
                            <Text style={tw`text-green-700 text-sm`}>Đã áp dụng mã giảm giá!</Text>
                            <Text style={tw`font-bold text-green-700`}>- {formatCurrency(appliedCoupon.discountAmount)}</Text>
                        </View>
                    ) : null}

                    {userPoints > 0 && (
                        <View style={tw`flex-row items-center justify-between mt-2 pt-3 border-t border-gray-100`}>
                            <View style={tw`flex-row items-center flex-1`}>
                                <Ionicons name="star" size={20} color="#F59E0B" style={tw`mr-2`} />
                                <View>
                                    <Text style={tw`text-gray-800`}>Dùng <Text style={tw`font-bold`}>{userPoints}</Text> điểm</Text>
                                    <Text style={tw`text-xs text-gray-500`}>Giảm {formatCurrency(userPoints)}</Text>
                                </View>
                            </View>
                            <TouchableOpacity
                                onPress={toggleUsePoints}
                                style={tw`px-4 py-2 rounded-full border ${usePoints ? 'bg-orange-50 border-orange-500' : 'border-gray-300'}`}
                            >
                                <Text style={tw`${usePoints ? 'font-bold text-orange-600' : 'text-gray-600'}`}>
                                    {usePoints ? 'Hủy dùng' : 'Sử dụng'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                {/* Order Summary */}
                <View style={tw`bg-white p-4 rounded-xl shadow-sm mb-4`}>
                    <Text style={tw`text-base font-bold text-gray-800 mb-3`}>Tóm tắt đơn hàng</Text>
                    {items.map((item) => (
                        <View key={item.id} style={tw`flex-row justify-between mb-2`}>
                            <Text style={tw`text-gray-600 flex-1 mr-2`} numberOfLines={1}>
                                {item.quantity}x {item.name}
                            </Text>
                            <Text style={tw`text-gray-800 font-medium`}>
                                {formatCurrency(item.price * item.quantity)}
                            </Text>
                        </View>
                    ))}
                    <Divider style={tw`my-3`} />
                    <View style={tw`flex-row justify-between mb-2`}>
                        <Text style={tw`text-gray-500`}>Tạm tính</Text>
                        <Text style={tw`text-gray-900`}>{formatCurrency(totalAmount)}</Text>
                    </View>
                    <View style={tw`flex-row justify-between mb-2`}>
                        <Text style={tw`text-gray-500`}>Phí vận chuyển</Text>
                        <Text style={tw`text-green-600 font-bold`}>Miễn phí</Text>
                    </View>

                    {appliedCoupon && (
                        <View style={tw`flex-row justify-between mb-2`}>
                            <Text style={tw`text-gray-500`}>Voucher giảm giá</Text>
                            <Text style={tw`text-green-600 font-bold`}>- {formatCurrency(appliedCoupon.discountAmount)}</Text>
                        </View>
                    )}

                    {usePoints && (
                        <View style={tw`flex-row justify-between mb-2`}>
                            <Text style={tw`text-gray-500`}>Dùng điểm</Text>
                            <Text style={tw`text-green-600 font-bold`}>- {formatCurrency(pointsToUse)}</Text>
                        </View>
                    )}

                    <Divider style={tw`my-3`} />
                    <View style={tw`flex-row justify-between`}>
                        <Text style={tw`text-lg font-bold text-gray-900`}>Thanh toán</Text>
                        <Text style={tw`text-xl font-bold text-orange-600`}>{formatCurrency(finalAmount)}</Text>
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Bar */}
            <View style={tw`absolute bottom-0 left-0 right-0 bg-white p-4 border-t border-gray-100 shadow-lg`}>
                <Button
                    mode="contained"
                    onPress={handlePlaceOrder}
                    loading={loading}
                    disabled={loading}
                    style={tw`bg-orange-600 rounded-lg py-1`}
                    labelStyle={tw`text-lg font-bold`}
                >
                    {loading ? 'Đang xử lý...' : `Đặt hàng (${formatCurrency(finalAmount)})`}
                </Button>
            </View>
        </SafeAreaView>
    );
};

export default CheckoutScreen;
