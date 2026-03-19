import React, { useEffect, useState } from 'react';
import { View, Image, ScrollView, TouchableOpacity, Dimensions, Alert } from 'react-native';
import { Text, ActivityIndicator, Badge } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import tw from 'twrnc';
import { getProductById, getSimilarProducts, trackProductView } from '../services/productService';
import { checkFavoriteStatus, toggleFavorite } from '../services/favoriteService';
import { getProductReviews } from '../services/reviewService';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../store/slices/cartSlice';

const { width, height } = Dimensions.get('window');

const ProductDetailScreen = ({ route, navigation }) => {
    const { productId } = route.params;
    const dispatch = useDispatch();
    const { totalQuantity } = useSelector((state) => state.cart);

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);

    // New Feature States
    const [isFavorite, setIsFavorite] = useState(false);
    const [similarProducts, setSimilarProducts] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [reviewStats, setReviewStats] = useState(null);

    useEffect(() => {
        const fetchProductData = async () => {
            try {
                // Track view lazily without awaiting to not block UI
                trackProductView(productId).catch(() => { });

                const [
                    detailRes,
                    favRes,
                    similarRes,
                    reviewRes
                ] = await Promise.allSettled([
                    getProductById(productId),
                    checkFavoriteStatus(productId),
                    getSimilarProducts(productId),
                    getProductReviews(productId, 1, 5)
                ]);

                if (detailRes.status === 'fulfilled' && detailRes.value?.success) {
                    setProduct(detailRes.value.data);
                }
                if (favRes.status === 'fulfilled' && favRes.value?.success) {
                    setIsFavorite(favRes.value.data?.isLiked || false);
                }
                if (similarRes.status === 'fulfilled' && similarRes.value?.success) {
                    setSimilarProducts(similarRes.value.data || []);
                }
                if (reviewRes.status === 'fulfilled' && reviewRes.value?.success) {
                    setReviews(reviewRes.value.data?.reviews || []);
                    setReviewStats(reviewRes.value.data?.stats || null);
                }
            } catch (error) {
                console.error('Error fetching product data:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchProductData();
    }, [productId]);

    const handleToggleFavorite = async () => {
        try {
            // Optimistic update
            setIsFavorite(!isFavorite);
            const res = await toggleFavorite(productId);
            if (res.success) {
                setIsFavorite(res.data.liked);
            } else {
                // Revert on failure
                setIsFavorite(!isFavorite);
            }
        } catch (error) {
            setIsFavorite(!isFavorite); // Revert
            console.error('Toggle favorite error:', error);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    const handleQuantityChange = (type) => {
        if (type === 'increase') {
            setQuantity(prev => prev + 1);
        } else {
            if (quantity > 1) {
                setQuantity(prev => prev - 1);
            }
        }
    };

    const handleAddToCart = () => {
        if (product) {
            dispatch(addToCart({
                ...product,
                quantity: quantity
            }));
            Alert.alert("Thành công", "Đã thêm sản phẩm vào giỏ hàng");
        }
    };

    if (loading) {
        return (
            <View style={tw`flex-1 justify-center items-center bg-white`}>
                <ActivityIndicator size="large" color="#F59E0B" />
            </View>
        );
    }

    if (!product) {
        return (
            <View style={tw`flex-1 justify-center items-center bg-white`}>
                <Text>Không tìm thấy sản phẩm</Text>
                <TouchableOpacity onPress={() => navigation.goBack()} style={tw`mt-4 bg-orange-500 px-4 py-2 rounded-full`}>
                    <Text style={tw`text-white font-bold`}>Quay lại</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={tw`flex-1 bg-white`}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={tw`pb-32`}>
                {/* Product Image */}
                <View style={[tw`relative w-full`, { height: height * 0.45 }]}>
                    <Image
                        source={{ uri: product.imageUrl || 'https://via.placeholder.com/400' }}
                        style={tw`w-full h-full`}
                        resizeMode="cover"
                    />

                    {/* Header Actions */}
                    <View style={tw`absolute top-0 left-0 right-0 flex-row justify-between items-center px-4 pt-12`}>
                        <TouchableOpacity
                            onPress={() => navigation.goBack()}
                            style={[tw`w-10 h-10 rounded-full justify-center items-center`, { backgroundColor: 'rgba(255,255,255,0.5)' }]}
                        >
                            <Ionicons name="arrow-back" size={24} color="#000" />
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => navigation.navigate('Cart')}
                            style={[tw`w-10 h-10 rounded-full justify-center items-center relative`, { backgroundColor: 'rgba(255,255,255,0.5)' }]}
                        >
                            <Ionicons name="cart-outline" size={24} color="#000" />
                            {totalQuantity > 0 && (
                                <Badge size={16} style={tw`absolute -top-1 -right-1 bg-red-500`}>{totalQuantity}</Badge>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Content */}
                <View style={tw`bg-white -mt-8 rounded-t-3xl px-6 pt-8 pb-4 border-b border-gray-100`}>
                    <View style={tw`flex-row justify-between items-start mb-2`}>
                        <View style={tw`flex-1 mr-4`}>
                            <Text style={tw`text-gray-500 text-xs font-bold uppercase tracking-wider mb-1`}>{product.category}</Text>
                            <Text style={tw`text-2xl font-bold text-gray-900 leading-8`}>{product.name}</Text>
                        </View>
                        <TouchableOpacity onPress={handleToggleFavorite} style={tw`p-2 bg-gray-50 rounded-full`}>
                            <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={28} color={isFavorite ? "#EF4444" : "#9CA3AF"} />
                        </TouchableOpacity>
                    </View>

                    <View style={tw`flex-row items-center mb-4`}>
                        <View style={tw`flex-row items-center bg-orange-50 px-2 py-1 rounded-lg mr-3`}>
                            <Ionicons name="star" size={16} color="#F59E0B" />
                            <Text style={tw`ml-1 text-orange-700 font-bold`}>
                                {reviewStats?.avg_rating ? Number(reviewStats.avg_rating).toFixed(1) : product.rating || 5.0}
                            </Text>
                        </View>
                        <Text style={tw`text-gray-500 text-sm mr-3 border-r border-gray-200 pr-3`}>
                            {reviewStats?.total_reviews || 0} đánh giá
                        </Text>
                        <Text style={tw`text-gray-500 text-sm`}>
                            Đã bán {product.buyerCount || product.sold_quantity || 0}
                        </Text>
                    </View>

                    <Text style={tw`text-3xl font-bold text-orange-600 mt-2`}>
                        {formatCurrency(product.price)}
                    </Text>

                    <View style={tw`flex-row items-center mt-6 mb-6 p-4 bg-gray-50 rounded-2xl`}>
                        <Image
                            source={{ uri: 'https://img.icons8.com/fluency/48/delivery.png' }}
                            style={tw`w-10 h-10 mr-4`}
                        />
                        <View>
                            <Text style={tw`font-bold text-gray-800`}>Giao hàng miễn phí</Text>
                            <Text style={tw`text-gray-500 text-xs`}>Cho đơn hàng trên 500k</Text>
                        </View>
                    </View>

                    <Text style={tw`text-lg font-bold text-gray-900 mb-2`}>Mô tả sản phẩm</Text>
                    <Text style={tw`text-gray-600 leading-6 text-sm mb-6`}>
                        {product.description || 'Chưa có mô tả cho sản phẩm này. Hãy thưởng thức hương vị đặc biệt của đặc sản ba miền Việt Nam.'}
                    </Text>

                    {/* Similar Products Section */}
                    {similarProducts.length > 0 && (
                        <View style={tw`mb-8`}>
                            <Text style={tw`text-lg font-bold text-gray-900 mb-4`}>Sản phẩm tương tự</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={tw`-mx-6 px-6`}>
                                {similarProducts.map(item => (
                                    <TouchableOpacity
                                        key={item.id}
                                        onPress={() => navigation.push('ProductDetail', { productId: item.id })}
                                        style={tw`w-36 mr-4 bg-gray-50 rounded-xl overflow-hidden border border-gray-100`}
                                    >
                                        <Image source={{ uri: item.image_url || 'https://via.placeholder.com/150' }} style={tw`w-full h-36`} />
                                        <View style={tw`p-2`}>
                                            <Text style={tw`font-bold text-gray-800 text-sm mb-1 line-clamp-2`} numberOfLines={2}>{item.name}</Text>
                                            <Text style={tw`text-orange-600 font-bold text-xs`}>{formatCurrency(item.price)}</Text>
                                        </View>
                                    </TouchableOpacity>
                                ))}
                                <View style={tw`w-6`} />{/* Right padding */}
                            </ScrollView>
                        </View>
                    )}

                    {/* Reviews Section */}
                    <View style={tw`mb-12`}>
                        <View style={tw`flex-row justify-between items-center mb-4`}>
                            <Text style={tw`text-lg font-bold text-gray-900`}>Khách hàng đánh giá</Text>
                            <TouchableOpacity>
                                <Text style={tw`text-orange-500 font-bold`}>Xem tất cả</Text>
                            </TouchableOpacity>
                        </View>

                        {reviews.length === 0 ? (
                            <View style={tw`items-center py-6 bg-gray-50 rounded-xl`}>
                                <Text style={tw`text-gray-500`}>Chưa có đánh giá nào</Text>
                            </View>
                        ) : (
                            reviews.map(review => (
                                <View key={review.id} style={tw`border-b border-gray-100 py-4`}>
                                    <View style={tw`flex-row items-center justify-between mb-2`}>
                                        <Text style={tw`font-bold text-gray-800`}>{review.user_name || 'Khách hàng'}</Text>
                                        <Text style={tw`text-xs text-gray-400`}>{new Date(review.created_at).toLocaleDateString()}</Text>
                                    </View>
                                    <View style={tw`flex-row mb-2`}>
                                        {[1, 2, 3, 4, 5].map(star => (
                                            <Ionicons
                                                key={star}
                                                name="star"
                                                size={14}
                                                color={star <= review.rating ? "#F59E0B" : "#D1D5DB"}
                                            />
                                        ))}
                                    </View>
                                    <Text style={tw`text-sm text-gray-600`}>{review.comment}</Text>
                                </View>
                            ))
                        )}
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Action Bar */}
            <View style={tw`absolute bottom-0 left-0 right-0 bg-white px-6 pt-4 pb-8 border-t border-gray-100 flex-row items-center shadow-lg`}>
                <View style={tw`flex-row items-center bg-gray-100 rounded-full px-4 py-2 mr-4`}>
                    <TouchableOpacity onPress={() => handleQuantityChange('decrease')} style={tw`p-1`}>
                        <Ionicons name="remove" size={20} color="#374151" />
                    </TouchableOpacity>
                    <Text style={tw`mx-4 font-bold text-lg text-gray-900`}>{quantity}</Text>
                    <TouchableOpacity onPress={() => handleQuantityChange('increase')} style={tw`p-1`}>
                        <Ionicons name="add" size={20} color="#374151" />
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    onPress={handleAddToCart}
                    style={tw`flex-1 bg-orange-600 rounded-full py-4 justify-center items-center shadow-md`}
                >
                    <Text style={tw`text-white font-bold text-lg`}>Thêm vào giỏ</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default ProductDetailScreen;
