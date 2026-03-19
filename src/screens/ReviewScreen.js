import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import tw from 'twrnc';
import { createReview } from '../services/reviewService';

const ReviewScreen = ({ route, navigation }) => {
    // Expected route params: productId, orderId, productName
    const { productId, orderId, productName } = route.params || {};

    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!rating || rating < 1 || rating > 5) {
            Alert.alert("Lỗi", "Vui lòng chọn số sao từ 1 đến 5");
            return;
        }

        setLoading(true);
        try {
            const response = await createReview({ productId, orderId, rating, comment });

            if (response.success) {
                const { reward } = response.data;
                Alert.alert(
                    "Đánh giá thành công!",
                    `Bạn nhận được ${reward.points} điểm tích lũy và voucher: ${reward.couponCode}`,
                    [{ text: "OK", onPress: () => navigation.goBack() }]
                );
            }
        } catch (error) {
            Alert.alert("Lỗi", error.message || "Không thể gửi đánh giá");
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={tw`flex-1 bg-white`}>
            <View style={tw`flex-row items-center p-4 border-b border-gray-100`}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={tw`mr-4`}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={tw`text-lg font-bold flex-1`}>Đánh giá sản phẩm</Text>
            </View>

            <View style={tw`p-6 h-full items-center`}>
                <Text style={tw`text-xl font-bold text-center mb-2`}>{productName || 'Sản phẩm'}</Text>

                <View style={tw`flex-row justify-center my-6`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                        <TouchableOpacity key={star} onPress={() => setRating(star)} style={tw`mx-1`}>
                            <Ionicons
                                name={star <= rating ? "star" : "star-outline"}
                                size={40}
                                color={star <= rating ? "#F59E0B" : "#D1D5DB"}
                            />
                        </TouchableOpacity>
                    ))}
                </View>

                <TextInput
                    style={[tw`w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-gray-800 mb-6`, { minHeight: 120 }]}
                    placeholder="Hãy chia sẻ cảm nhận của bạn về sản phẩm này nhé..."
                    placeholderTextColor="#9CA3AF"
                    multiline
                    textAlignVertical="top"
                    value={comment}
                    onChangeText={setComment}
                />

                <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={loading}
                    style={tw`w-full bg-orange-600 rounded-full py-4 items-center shadow-md ${loading ? 'opacity-70' : ''}`}
                >
                    {loading ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text style={tw`text-white font-bold text-lg`}>Gửi đánh giá & Nhận thưởng</Text>
                    )}
                </TouchableOpacity>

                <View style={tw`mt-8 p-4 bg-orange-50 rounded-xl w-full flex-row items-center border border-orange-100`}>
                    <Ionicons name="gift" size={24} color="#F59E0B" style={tw`mr-3`} />
                    <View style={tw`flex-1`}>
                        <Text style={tw`font-bold text-orange-800`}>Sẽ được nhận sau khi đánh giá</Text>
                        <Text style={tw`text-sm text-orange-600`}>Tặng 500 điểm tích lũy & Mã giảm 10% (tối đa 50k)</Text>
                    </View>
                </View>
            </View>
        </SafeAreaView>
    );
};

export default ReviewScreen;
