import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { loadCartFromStorage } from '../store/slices/cartSlice';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import OtpVerifyScreen from '../screens/OtpVerifyScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import ResetPasswordScreen from '../screens/ResetPasswordScreen';
import ProfileScreen from '../screens/ProfileScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import ChangePasswordScreen from '../screens/ChangePasswordScreen';

import ChangeEmailScreen from '../screens/ChangeEmailScreen';
import HomeScreen from '../screens/HomeScreen';
import CartScreen from '../screens/CartScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
import OrderHistoryScreen from '../screens/OrderHistoryScreen';
import OrderDetailScreen from '../screens/OrderDetailScreen';

import ProductDetailScreen from '../screens/ProductDetailScreen';

import ReviewScreen from '../screens/ReviewScreen';
import FavoriteScreen from '../screens/FavoriteScreen';
import LoyaltyPointsScreen from '../screens/LoyaltyPointsScreen';
import VoucherScreen from '../screens/VoucherScreen';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(loadCartFromStorage());
    }, [dispatch]);

    return (
        <NavigationContainer>
            <Stack.Navigator
                initialRouteName="Login"
                screenOptions={{
                    headerShown: false
                }}
            >
                <Stack.Screen name="Login" component={LoginScreen} />
                <Stack.Screen name="Register" component={RegisterScreen} />
                <Stack.Screen name="OtpVerify" component={OtpVerifyScreen} />
                <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
                <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
                <Stack.Screen name="Home" component={HomeScreen} />
                <Stack.Screen name="Cart" component={CartScreen} />
                <Stack.Screen name="Checkout" component={CheckoutScreen} />
                <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} />
                <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />
                <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
                <Stack.Screen name="Profile" component={ProfileScreen} />
                <Stack.Screen name="EditProfile" component={EditProfileScreen} />
                <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
                <Stack.Screen name="ChangeEmail" component={ChangeEmailScreen} />
                <Stack.Screen name="Review" component={ReviewScreen} />
                <Stack.Screen name="Favorites" component={FavoriteScreen} />
                <Stack.Screen name="LoyaltyPoints" component={LoyaltyPointsScreen} />
                <Stack.Screen name="Vouchers" component={VoucherScreen} />
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default AppNavigator;
