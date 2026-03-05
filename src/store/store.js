import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import cartReducer from './slices/cartSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Middleware to save cart to AsyncStorage
const cartMiddleware = store => next => action => {
    const result = next(action);
    if (action.type.startsWith('cart/')) {
        const cartState = store.getState().cart;
        AsyncStorage.setItem('cart', JSON.stringify(cartState))
            .catch(err => console.error('Failed to save cart:', err));
    }
    return result;
};

export const store = configureStore({
    reducer: {
        auth: authReducer,
        cart: cartReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false,
        }).concat(cartMiddleware),
});
