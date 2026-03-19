import React, { useEffect, useState, useCallback, useRef } from 'react';
import { View, ScrollView, TouchableOpacity, Image, Dimensions, FlatList, TextInput, RefreshControl, StyleSheet } from 'react-native';
import { Text, Avatar, ActivityIndicator, Badge, IconButton } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { loadUser, logoutUser } from '../store/slices/authSlice';
import tw from 'twrnc';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { getProducts, getRecentlyViewed } from '../services/productService';
import CategoryList from '../components/CategoryList';
import BestSellerList from '../components/BestSellerList';
import DiscountProductList from '../components/DiscountProductList';

const { width } = Dimensions.get('window');

const HomeScreen = ({ navigation }) => {
    const dispatch = useDispatch();
    const { user, loading: authLoading, isAuthenticated } = useSelector((state) => state.auth);
    const cartCount = useSelector((state) => state.cart.items.reduce((sum, item) => sum + item.quantity, 0));

    // Data State
    const [products, setProducts] = useState([]);
    const [loadingProducts, setLoadingProducts] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [recentlyViewed, setRecentlyViewed] = useState([]);

    // Pagination State
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);

    // Filter State
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState(null); // null means 'All'

    useEffect(() => {
        const initAuth = async () => {
            if (!isAuthenticated) {
                try {
                    await dispatch(loadUser()).unwrap();
                } catch (error) {
                    navigation.replace('Login');
                }
            } else if (!user) {
                dispatch(loadUser());
            }
        };
        initAuth();
    }, [isAuthenticated, user, dispatch, navigation]);

    const fetchData = useCallback(async (isRefresh = false) => {
        try {
            // Fetch Products only if searching or filtering
            if (searchQuery || selectedCategory) {
                await fetchProductsList(1, false);
            } else {
                // Fetch recently viewed for dashboard
                if (user) {
                    const recentlyRes = await getRecentlyViewed(10);
                    if (recentlyRes.success) {
                        setRecentlyViewed(recentlyRes.data);
                    }
                }
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoadingProducts(false);
            setRefreshing(false);
        }
    }, [searchQuery, selectedCategory, user]);

    const fetchProductsList = async (pageToLoad, isLoadMore = false) => {
        if (!isLoadMore) setLoadingProducts(true);

        try {
            const params = {
                q: searchQuery,
                category: selectedCategory,
                limit: 10, // Giảm limit để dễ test lazy loading
                page: pageToLoad
            };

            const result = await getProducts(params);

            if (result.success) {
                const newProducts = result.data;

                if (isLoadMore) {
                    setProducts(prev => [...prev, ...newProducts]);
                } else {
                    setProducts(newProducts);
                }

                // Check if we have more data
                if (newProducts.length < 10) {
                    setHasMore(false);
                } else {
                    setHasMore(true);
                }

                setPage(pageToLoad);
            }
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoadingProducts(false);
            setLoadingMore(false);
        }
    };

    // Initial load and when filters change
    useEffect(() => {
        // Reset state when filters change
        setPage(1);
        setHasMore(true);
        setProducts([]);

        const delayDebounceFn = setTimeout(() => {
            if (searchQuery || selectedCategory) {
                fetchProductsList(1, false);
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery, selectedCategory]);

    // Fetch recently viewed when user is available
    useEffect(() => {
        if (user) {
            getRecentlyViewed(10)
                .then(res => {
                    if (res && res.success) {
                        setRecentlyViewed(res.data || []);
                    }
                })
                .catch(() => { });
        }
    }, [user]);

    const onRefresh = () => {
        setRefreshing(true);
        if (searchQuery || selectedCategory) {
            fetchProductsList(1, false).then(() => setRefreshing(false));
        } else {
            fetchData(true);
        }
    };

    const handleLoadMore = () => {
        if (!loadingMore && hasMore && !loadingProducts && (searchQuery || selectedCategory)) {
            setLoadingMore(true);
            fetchProductsList(page + 1, true);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    const renderProductItem = ({ item }) => (
        <TouchableOpacity
            style={tw`w-[48%] bg-white rounded-xl mb-4 shadow-sm border border-gray-100 overflow-hidden`}
            onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
        >
            <View style={tw`h-36 relative`}>
                <Image
                    source={{ uri: item.imageUrl || 'https://via.placeholder.com/150' }}
                    style={tw`w-full h-full`}
                    resizeMode="cover"
                />
                <View style={[tw`absolute top-2 right-2 px-1.5 py-0.5 rounded-md flex-row items-center`, { backgroundColor: 'rgba(255,255,255,0.9)' }]}>
                    <Ionicons name="star" size={10} color="#F59E0B" />
                    <Text style={tw`text-[10px] font-bold ml-1`}>{item.rating || '5.0'}</Text>
                </View>
            </View>
            <View style={tw`p-3`}>
                <Text style={tw`font-semibold text-gray-800 text-sm mb-1`} numberOfLines={2}>{item.name}</Text>
                <View style={tw`flex-row justify-between items-center mt-1`}>
                    <Text style={tw`font-bold text-orange-600 text-xs`}>{formatCurrency(item.price)}</Text>
                    <TouchableOpacity style={tw`bg-orange-100 p-1.5 rounded-full`}>
                        <Ionicons name="add" size={16} color="#D97706" />
                    </TouchableOpacity>
                </View>
            </View>
        </TouchableOpacity>
    );

    const renderFooter = () => {
        if (!loadingMore) return null;
        return (
            <View style={tw`py-4 justify-center items-center`}>
                <ActivityIndicator color="#F59E0B" size="small" />
            </View>
        );
    };

    if (authLoading || !user) {
        return (
            <View style={tw`flex-1 justify-center items-center bg-white`}>
                <ActivityIndicator size="large" color="#F59E0B" />
            </View>
        );
    }

    return (
        <SafeAreaView style={tw`flex-1 bg-gray-50`} edges={['right', 'top', 'left']}>
            <StatusBar style="dark" />

            {/* Top Bar */}
            <View style={tw`flex-row justify-between items-center px-4 py-3 bg-white`}>
                <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
                    <Text style={tw`text-gray-500 text-xs`}>Xin chào,</Text>
                    <Text style={tw`text-gray-900 font-bold text-lg`}>{user.fullName || user.username}</Text>
                </TouchableOpacity>
                <View style={tw`flex-row`}>
                    <TouchableOpacity style={tw`relative bg-gray-100 p-2 rounded-full mr-3`}>
                        <Ionicons name="notifications-outline" size={22} color="#374151" />
                        <View style={tw`absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white`} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={tw`relative bg-gray-100 p-2 rounded-full`}
                        onPress={() => navigation.navigate('Cart')}
                    >
                        <Ionicons name="cart-outline" size={22} color="#374151" />
                        {cartCount > 0 && (
                            <Badge size={16} style={tw`absolute -top-1 -right-1 bg-red-500 font-bold`}>
                                {cartCount}
                            </Badge>
                        )}
                    </TouchableOpacity>
                </View>
            </View>

            {/* Search Bar */}
            <View style={tw`px-4 pb-4 bg-white shadow-sm z-10`}>
                <View style={tw`flex-row items-center bg-gray-100 rounded-xl px-3 h-11 border border-gray-200`}>
                    <Ionicons name="search" size={20} color="#9CA3AF" />
                    <TextInput
                        placeholder="Bạn đang tìm món ngon gì?"
                        style={tw`flex-1 ml-2 text-gray-700 h-full`}
                        placeholderTextColor="#9CA3AF"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        returnKeyType="search"
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <Ionicons name="close-circle" size={18} color="#9CA3AF" />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Content Switcher */}
            {(searchQuery || selectedCategory) ? (
                // VIEW MODE: Lazy Loading List
                <View style={tw`flex-1 px-4 mt-2`}>
                    <View style={tw`flex-row justify-between items-center mb-4`}>
                        <Text style={tw`text-lg font-bold text-gray-900`}>
                            {searchQuery ? `Kết quả tìm kiếm: "${searchQuery}"` : `Danh mục: ${selectedCategory}`}
                        </Text>
                    </View>

                    {loadingProducts && page === 1 ? (
                        <View style={tw`flex-1 justify-center items-center`}>
                            <ActivityIndicator color="#F59E0B" size="large" />
                        </View>
                    ) : products.length === 0 ? (
                        <View style={tw`flex-1 justify-center items-center`}>
                            <Ionicons name="search-outline" size={48} color="#D1D5DB" />
                            <Text style={tw`text-gray-400 mt-2`}>Không tìm thấy sản phẩm nào</Text>
                        </View>
                    ) : (
                        <FlatList
                            data={products}
                            renderItem={renderProductItem}
                            keyExtractor={(item) => item.id.toString()}
                            numColumns={2}
                            columnWrapperStyle={tw`justify-between`}
                            showsVerticalScrollIndicator={false}
                            onEndReached={handleLoadMore}
                            onEndReachedThreshold={0.5}
                            ListFooterComponent={renderFooter}
                            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                            contentContainerStyle={tw`pb-20 pt-2`}
                        />
                    )}

                    {/* Category List floating or integrated? 
                        Ideally, for UX, if a category is selected, we might want to let user switch category easily.
                        But keeping it simple as per requirement "bấm vào từng category".
                        User can clear filter by pressing "close" on search or back. 
                        Let's add a "Clear Filter" button if needed, but current UI has back flow logic.
                      */}
                </View>
            ) : (
                // VIEW MODE: Dashboard (ScrollView)
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={tw`pb-24`}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                >
                    {/* Hero Banner */}
                    <View style={tw`px-4 mt-4`}>
                        <View style={tw`rounded-2xl overflow-hidden h-48 relative shadow-md`}>
                            <Image
                                source={{ uri: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=2000&auto=format&fit=crop' }}
                                style={tw`w-full h-full`}
                                resizeMode="cover"
                            />
                            <View style={{ ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.3)' }} />
                            <View style={tw`absolute bottom-4 left-4 right-4`}>
                                <Text style={tw`text-white text-xs font-bold uppercase tracking-wider mb-1 bg-orange-500 self-start px-2 py-0.5 rounded-md`}>Khuyến mãi</Text>
                                <Text style={tw`text-white text-2xl font-bold mb-2`}>Mâm Cỗ Tết Việt</Text>
                                <TouchableOpacity style={tw`bg-white self-start px-4 py-2 rounded-full`}>
                                    <Text style={tw`text-gray-900 font-bold text-xs`}>Mua ngay</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>

                    {/* Categories */}
                    <CategoryList
                        selectedCategory={selectedCategory}
                        onSelectCategory={setSelectedCategory}
                    />

                    {/* Recently Viewed */}
                    {recentlyViewed.length > 0 && (
                        <View style={tw`mt-6`}>
                            <View style={tw`flex-row justify-between items-center px-4 mb-3`}>
                                <Text style={tw`text-lg font-bold text-gray-900`}>Đã xem gần đây</Text>
                                <TouchableOpacity>
                                    <Text style={tw`text-orange-600 font-bold text-sm`}>Xem tất cả</Text>
                                </TouchableOpacity>
                            </View>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={tw`pl-4 pr-4 pb-2`}>
                                {recentlyViewed.map(item => (
                                    <TouchableOpacity
                                        key={item.id}
                                        onPress={() => navigation.push('ProductDetail', { productId: item.id })}
                                        style={tw`w-36 bg-white rounded-xl shadow-sm border border-gray-100 mr-4 overflow-hidden`}
                                    >
                                        <Image
                                            source={{ uri: item.imageUrl || item.image_url || 'https://via.placeholder.com/150' }}
                                            style={tw`w-full h-32`}
                                            resizeMode="cover"
                                        />
                                        <View style={tw`p-2`}>
                                            <Text style={tw`font-semibold text-gray-800 text-sm mb-1`} numberOfLines={1}>{item.name}</Text>
                                            <Text style={tw`font-bold text-orange-600 text-xs`}>{formatCurrency(item.price)}</Text>
                                        </View>
                                    </TouchableOpacity>
                                ))}
                                <View style={tw`w-4`} />
                            </ScrollView>
                        </View>
                    )}

                    <BestSellerList />
                    <DiscountProductList />

                </ScrollView>
            )}

            {/* Floating Logout */}
            <TouchableOpacity
                onPress={() => dispatch(logoutUser()) && navigation.replace('Login')}
                style={tw`absolute bottom-6 right-6 bg-gray-900/80 p-3 rounded-full shadow-lg`}
            >
                <Ionicons name="log-out-outline" size={24} color="white" />
            </TouchableOpacity>

        </SafeAreaView>
    );
};

export default HomeScreen;
