import { io } from 'socket.io-client';
import { BASE_URL } from './apiClient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';

let socket = null;

export const connectSocket = async () => {
    if (socket) return;
    
    try {
        const token = await AsyncStorage.getItem('jwt_token');
        if (!token) return;

        socket = io(BASE_URL, {
            auth: { token },
            transports: ['websocket', 'polling'],
        });

        socket.on('connect', () => {
            console.log('Socket connected:', socket.id);
        });

        socket.on('disconnect', () => {
            console.log('Socket disconnected');
        });

        // Listen for user notifications
        socket.on('notification', (notif) => {
            console.log('New socket notification:', notif);
            Toast.show({
                type: 'info',
                text1: notif.title || 'Thông báo mới',
                text2: notif.body,
                visibilityTime: 4000,
            });
        });
    } catch (error) {
        console.error('Socket connect error:', error);
    }
};

export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};

export const getSocket = () => socket;
