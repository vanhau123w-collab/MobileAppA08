import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const loadCartFromStorage = createAsyncThunk(
    'cart/loadFromStorage',
    async () => {
        try {
            const cartData = await AsyncStorage.getItem('cart');
            if (cartData) {
                return JSON.parse(cartData);
            }
        } catch (error) {
            console.error('Failed to load cart from storage:', error);
        }
        return { items: [], totalAmount: 0 };
    }
);

const initialState = {
    items: [],
    totalQuantity: 0,
    totalAmount: 0,
    loading: false,
};

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        addToCart: (state, action) => {
            const newItem = action.payload;
            const existingItem = state.items.find(item => item.id === newItem.id);

            if (!existingItem) {
                state.items.push({
                    id: newItem.id,
                    name: newItem.name,
                    price: newItem.price,
                    quantity: newItem.quantity || 1,
                    imageUrl: newItem.imageUrl,
                    supplier: newItem.supplier || 'Dac San Viet'
                });
            } else {
                existingItem.quantity += newItem.quantity || 1;
            }

            state.totalQuantity = state.items.reduce((total, item) => total + item.quantity, 0);
            state.totalAmount = state.items.reduce((total, item) => total + item.price * item.quantity, 0);
        },
        removeFromCart: (state, action) => {
            const id = action.payload;
            state.items = state.items.filter(item => item.id !== id);

            state.totalQuantity = state.items.reduce((total, item) => total + item.quantity, 0);
            state.totalAmount = state.items.reduce((total, item) => total + item.price * item.quantity, 0);
        },
        updateQuantity: (state, action) => {
            const { id, quantity } = action.payload;
            const item = state.items.find(item => item.id === id);

            if (item) {
                item.quantity = quantity;
                if (item.quantity <= 0) {
                    state.items = state.items.filter(i => i.id !== id);
                }
            }

            state.totalQuantity = state.items.reduce((total, item) => total + item.quantity, 0);
            state.totalAmount = state.items.reduce((total, item) => total + item.price * item.quantity, 0);
        },
        clearCart: (state) => {
            state.items = [];
            state.totalQuantity = 0;
            state.totalAmount = 0;
        }
    },
    extraReducers: (builder) => {
        builder.addCase(loadCartFromStorage.fulfilled, (state, action) => {
            if (action.payload) {
                state.items = action.payload.items || [];
                state.totalQuantity = action.payload.totalQuantity || 0;
                state.totalAmount = action.payload.totalAmount || 0;
            }
        });
    }
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;

export default cartSlice.reducer;
