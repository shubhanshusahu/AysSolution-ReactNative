import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

const PropertyShimmer = ({ variant = 'admin', count = 2 }) => {
    const progress = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const animation = Animated.loop(
            Animated.sequence([
                Animated.timing(progress, {
                    toValue: 1,
                    duration: 900,
                    useNativeDriver: true,
                }),
                Animated.timing(progress, {
                    toValue: 0,
                    duration: 900,
                    useNativeDriver: true,
                }),
            ])
        );
        animation.start();
        return () => animation.stop();
    }, [progress]);

    const translateX = progress.interpolate({
        inputRange: [0, 1],
        outputRange: [-240, 240],
    });

    return (
        <View style={styles.container}>
            {Array.from({ length: count }, (_, index) => (
                <View
                    key={index}
                    style={variant === 'landing' ? styles.landingCard : styles.adminCard}
                >
                    {variant === 'landing' ? (
                        <>
                            <View style={[styles.block, styles.hero]} />
                            <View style={[styles.block, styles.title]} />
                            <View style={[styles.block, styles.description]} />
                            <View style={[styles.block, styles.shortDescription]} />
                            <View style={styles.actionRow}>
                                <View style={[styles.block, styles.actionButton]} />
                                <View style={[styles.block, styles.actionButton]} />
                            </View>
                        </>
                    ) : (
                        <>
                            <View style={[styles.block, styles.adminImage]} />
                            <View style={styles.adminText}>
                                <View style={[styles.block, styles.adminTitle]} />
                                <View style={[styles.block, styles.adminLine]} />
                                <View style={[styles.block, styles.adminShortLine]} />
                            </View>
                            <View style={styles.adminActions}>
                                <View style={[styles.block, styles.adminButton]} />
                                <View style={[styles.block, styles.adminButton]} />
                            </View>
                        </>
                    )}
                    <Animated.View
                        pointerEvents="none"
                        style={[styles.sheen, { transform: [{ translateX }] }]}
                    />
                </View>
            ))}
        </View>
    );
};

export default PropertyShimmer;

const styles = StyleSheet.create({
    container: {
        gap: 12,
    },
    adminCard: {
        height: 112,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        gap: 10,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        overflow: 'hidden',
    },
    landingCard: {
        height: 290,
        padding: 14,
        gap: 10,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        overflow: 'hidden',
    },
    block: {
        backgroundColor: 'rgba(255,255,255,0.12)',
        borderRadius: 8,
    },
    adminImage: {
        width: 64,
        height: 64,
        borderRadius: 10,
    },
    adminText: {
        flex: 1,
        gap: 9,
    },
    adminTitle: {
        width: '82%',
        height: 14,
    },
    adminLine: {
        width: '100%',
        height: 10,
    },
    adminShortLine: {
        width: '70%',
        height: 10,
    },
    adminActions: {
        gap: 8,
    },
    adminButton: {
        width: 58,
        height: 28,
    },
    hero: {
        width: '100%',
        height: 150,
    },
    title: {
        width: '72%',
        height: 14,
    },
    description: {
        width: '96%',
        height: 10,
    },
    shortDescription: {
        width: '68%',
        height: 10,
    },
    actionRow: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 4,
    },
    actionButton: {
        width: 92,
        height: 30,
        borderRadius: 12,
    },
    sheen: {
        position: 'absolute',
        top: -40,
        bottom: -40,
        width: 64,
        backgroundColor: 'rgba(255,255,255,0.08)',
    },
});
