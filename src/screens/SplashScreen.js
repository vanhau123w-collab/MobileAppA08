import React, { useEffect, useRef } from 'react';
import {
    View,
    Image,
    StyleSheet,
    Animated,
    Dimensions,
    Text,
} from 'react-native';
import { theme } from '../styles/theme';

const { width, height } = Dimensions.get('window');

const SplashScreen = ({ navigation }) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.7)).current;
    const textFadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Logo animation: fade in + scale up
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 900,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 5,
                tension: 60,
                useNativeDriver: true,
            }),
        ]).start();

        // Text fades in slightly after logo
        Animated.timing(textFadeAnim, {
            toValue: 1,
            duration: 800,
            delay: 600,
            useNativeDriver: true,
        }).start();

        // Navigate to Login after 2.5 seconds
        const timer = setTimeout(() => {
            navigation.replace('Login');
        }, 2500);

        return () => clearTimeout(timer);
    }, []);

    return (
        <View style={styles.container}>
            {/* Background gradient overlay */}
            <View style={styles.gradientOverlay} />

            {/* Decorative circles */}
            <View style={styles.circleTopLeft} />
            <View style={styles.circleBottomRight} />

            {/* Logo */}
            <Animated.View
                style={[
                    styles.logoContainer,
                    {
                        opacity: fadeAnim,
                        transform: [{ scale: scaleAnim }],
                    },
                ]}
            >
                <Image
                    source={require('../../assets/dacsanviet-icon.jpg')}
                    style={styles.logo}
                    resizeMode="cover"
                />
            </Animated.View>

            {/* App name & tagline */}
            <Animated.View style={[styles.textContainer, { opacity: textFadeAnim }]}>
                <Text style={styles.appName}>Đặc Sản Việt</Text>
                <Text style={styles.tagline}>Hương vị quê hương</Text>
            </Animated.View>

            {/* Bottom loading dots */}
            <Animated.View style={[styles.dotsContainer, { opacity: textFadeAnim }]}>
                <View style={[styles.dot, styles.dotActive]} />
                <View style={styles.dot} />
                <View style={styles.dot} />
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
        alignItems: 'center',
        justifyContent: 'center',
    },
    gradientOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#0a0a0a',
        opacity: 0.5,
    },
    circleTopLeft: {
        position: 'absolute',
        top: -80,
        left: -80,
        width: 250,
        height: 250,
        borderRadius: 125,
        backgroundColor: theme.colors.primary,
        opacity: 0.12,
    },
    circleBottomRight: {
        position: 'absolute',
        bottom: -100,
        right: -80,
        width: 300,
        height: 300,
        borderRadius: 150,
        backgroundColor: theme.colors.secondary,
        opacity: 0.1,
    },
    logoContainer: {
        width: 160,
        height: 160,
        borderRadius: 36,
        overflow: 'hidden',
        elevation: 20,
        shadowColor: theme.colors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.5,
        shadowRadius: 20,
        borderWidth: 2,
        borderColor: 'rgba(108, 99, 255, 0.4)',
    },
    logo: {
        width: '100%',
        height: '100%',
    },
    textContainer: {
        marginTop: 32,
        alignItems: 'center',
    },
    appName: {
        fontSize: 32,
        fontWeight: '800',
        color: theme.colors.text,
        letterSpacing: 1.5,
    },
    tagline: {
        fontSize: 14,
        color: theme.colors.textSecondary,
        marginTop: 8,
        letterSpacing: 2,
        textTransform: 'uppercase',
    },
    dotsContainer: {
        position: 'absolute',
        bottom: 60,
        flexDirection: 'row',
        alignItems: 'center',
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: 'rgba(255,255,255,0.2)',
        marginHorizontal: 4,
    },
    dotActive: {
        backgroundColor: theme.colors.primary,
        width: 24,
        borderRadius: 4,
        marginHorizontal: 4,
    },
});

export default SplashScreen;
