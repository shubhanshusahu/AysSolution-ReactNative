import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

export const PROPERTY_TAG_OPTIONS = [
    'New',
    'Trending',
    'Filling Fast',
    'Early Bird',
    'Limited Offer',
];

export const parsePropertyTags = (value) => {
    const values = Array.isArray(value) ? value : typeof value === 'string' ? value.split(',') : [];
    return [...new Set(values
        .filter(tag => typeof tag === 'string')
        .map(tag => tag.trim())
        .filter(tag => PROPERTY_TAG_OPTIONS.includes(tag)))];
};

const TAG_STYLES = {
    New: {
        icon: 'new-box',
        color: '#FFFFFF',
        backgroundColor: '#047857',
        borderColor: '#6EE7B7',
    },
    Trending: {
        icon: 'trending-up',
        color: '#FFFFFF',
        backgroundColor: '#C2410C',
        borderColor: '#FDBA74',
    },
    'Filling Fast': {
        icon: 'fire',
        color: '#FFFFFF',
        backgroundColor: '#BE123C',
        borderColor: '#FDA4AF',
    },
    'Early Bird': {
        icon: 'clock-fast',
        color: '#FFFFFF',
        backgroundColor: '#B45309',
        borderColor: '#FDE68A',
    },
    'Limited Offer': {
        icon: 'ticket-percent',
        color: '#FFFFFF',
        backgroundColor: '#6D28D9',
        borderColor: '#C4B5FD',
    },
};

const PropertyTag = ({ tag, small = false }) => {
    const tagStyle = TAG_STYLES[tag];
    if (!tagStyle) {
        return null;
    }

    return (
        <View
            style={[
                styles.badge,
                small && styles.smallBadge,
                { backgroundColor: tagStyle.backgroundColor, borderColor: tagStyle.borderColor },
            ]}
        >
            <MaterialCommunityIcons
                name={tagStyle.icon}
                size={small ? 12 : 14}
                color={tagStyle.color}
            />
            <Text style={[styles.label, small && styles.smallLabel, { color: tagStyle.color }]}>
                {tag}
            </Text>
        </View>
    );
};

export default PropertyTag;

const styles = StyleSheet.create({
    badge: {
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 16,
        borderWidth: 1,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.35,
        shadowRadius: 3,
    },
    smallBadge: {
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    label: {
        fontSize: 13,
        fontWeight: '700',
        letterSpacing: 0.2,
    },
    smallLabel: {
        fontSize: 11,
    },
});
