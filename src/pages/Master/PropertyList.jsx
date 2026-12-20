import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import DraggableFlatList from 'react-native-draggable-flatlist';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { GetReq, DeleteReq, PutReq } from '../../apiCalls/api';
import { lightTheme } from '../../data';
import PropertyShimmer from '../../components/PropertyShimmer';
import PropertyTag, { parsePropertyTags } from '../../components/PropertyTag';

const PropertyList = ({ onEdit, refreshToken = 0, style }) => {
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [savingOrder, setSavingOrder] = useState(false);

    const fetchProperties = useCallback(async () => {
        try {
            setLoading(true);
            const res = await GetReq('/master');
            if (!Array.isArray(res?.data)) {
                throw new Error('Property list response was invalid');
            }
            setProperties(res.data);
            setLoadError(false);
        } catch (e) {
            setLoadError(true);
            console.warn('Error fetching properties:', e);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProperties();
    }, [fetchProperties, refreshToken]);

    const confirmDelete = (id, name) => {
        Alert.alert(
            'Delete Property',
            `Are you sure you want to delete "${name}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: () => handleDelete(id) },
            ]
        );
    };

    const handleDelete = async (id) => {
        try {
            setDeletingId(id);
            await DeleteReq(`/master/${id}`, 'Property deleted!');
            setProperties(prev => prev.filter(p => p.idmaster !== id));
        } catch (e) {
            Alert.alert('Delete Failed', 'Could not delete this property.');
            console.warn(e);
        } finally {
            setDeletingId(null);
        }
    };

    const handleDragEnd = async ({ data }) => {
        const previousOrder = properties;
        setProperties(data);
        setSavingOrder(true);
        try {
            const response = await PutReq('/master/order', {
                propertyIds: data.map(property => Number(property.idmaster)),
            });
            if (response?.data?.status !== 200) {
                throw new Error('Could not save the new property order');
            }
        } catch (error) {
            setProperties(previousOrder);
            Alert.alert('Reorder Failed', 'Could not save the new property order. Please try again.');
            console.warn(error);
        } finally {
            setSavingOrder(false);
        }
    };

    return (
        <DraggableFlatList
            containerStyle={styles.container}
            style={[styles.list, style]}
            contentContainerStyle={styles.listContent}
            data={properties}
            keyExtractor={item => String(item.idmaster)}
            onDragEnd={handleDragEnd}
            activationDistance={8}
            ListHeaderComponent={
                <View>
                    <View style={styles.listHeader}>
                        <Text style={styles.heading}>Added Properties</Text>
                        <Text style={styles.dragHint}>Hold the grip to reorder properties on the landing page.</Text>
                    </View>
                </View>
            }
            ListEmptyComponent={
                <View style={styles.emptyState}>
                    {loading ? (
                        <PropertyShimmer variant="admin" count={3} />
                    ) : loadError ? (
                        <>
                            <Text style={styles.emptyText}>Could not load properties.</Text>
                            <TouchableOpacity style={styles.retryBtn} onPress={fetchProperties}>
                                <Text style={styles.editBtnText}>Retry</Text>
                            </TouchableOpacity>
                        </>
                    ) : (
                        <Text style={styles.emptyText}>No properties added yet.</Text>
                    )}
                </View>
            }
            renderItem={({ item, drag, isActive }) => {
                const firstImg = item.imgs?.split(',')[0];
                const itemTags = parsePropertyTags(item.tags ?? item.tag);
                return (
                    <View style={[styles.card, isActive && styles.activeCard]}>
                        <TouchableOpacity
                            style={styles.dragHandle}
                            onLongPress={drag}
                            delayLongPress={200}
                            disabled={savingOrder || deletingId !== null}
                            accessibilityRole="button"
                            accessibilityLabel={`Reorder ${item.name || item.pName}`}
                        >
                            <FontAwesome5 name="grip-lines" size={18} color="#9a9a9a" />
                        </TouchableOpacity>
                        {firstImg ? (
                            <Image source={{ uri: firstImg }} style={styles.cardImg} />
                        ) : (
                            <View style={[styles.cardImg, styles.cardImgPlaceholder]}>
                                <Text style={{ color: '#999' }}>No Image</Text>
                            </View>
                        )}
                        <View style={styles.cardBody}>
                            <Text style={styles.cardTitle} numberOfLines={1}>{item.name || item.pName}</Text>
                            {itemTags.length > 0 && (
                                <View style={styles.propertyTags}>
                                    {itemTags.map(tag => (
                                        <PropertyTag key={tag} tag={tag} small />
                                    ))}
                                </View>
                            )}
                            <Text style={styles.cardDesc} numberOfLines={2}>
                                {item.pdesc || item.pDesc}
                            </Text>
                            <Text style={styles.cardRange}>Range: {item.prange || item.pRange}</Text>
                        </View>
                        <View style={styles.cardActions}>
                            <TouchableOpacity
                                style={styles.editBtn}
                                onPress={() => onEdit?.(item)}
                                disabled={deletingId === item.idmaster || savingOrder}
                            >
                                <Text style={styles.editBtnText}>Edit</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.deleteBtn}
                                onPress={() => confirmDelete(item.idmaster, item.name || item.pName)}
                                disabled={deletingId === item.idmaster || savingOrder}
                            >
                                {deletingId === item.idmaster ? (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    <Text style={styles.deleteBtnText}>Delete</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                );
            }}
        />
    );
};

export default PropertyList;

const styles = StyleSheet.create({
    container: { flex: 1, minHeight: 0 },
    list: { flex: 1, minHeight: 0 },
    listContent: { flexGrow: 1, paddingBottom: 24 },
    listHeader: { paddingTop: 12, paddingBottom: 8 },
    heading: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    dragHint: {
        color: '#9a9a9a',
        fontSize: 12,
        marginBottom: 8,
    },
    emptyState: {
        paddingTop: 8,
    },
    emptyText: {
        color: '#9a9a9a',
        fontSize: 14,
        marginTop: 8,
        textAlign: 'center',
    },
    retryBtn: {
        backgroundColor: lightTheme.blue,
        borderRadius: 10,
        paddingHorizontal: 18,
        paddingVertical: 9,
        marginTop: 14,
    },
    card: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        borderRadius: 16,
        padding: 12,
        marginBottom: 12,
        alignItems: 'center',
    },
    activeCard: {
        backgroundColor: '#292929',
        borderColor: lightTheme.blue,
    },
    dragHandle: {
        padding: 8,
        marginRight: 4,
    },
    cardImg: {
        width: 60,
        height: 60,
        borderRadius: 10,
        marginRight: 12,
    },
    cardImgPlaceholder: {
        backgroundColor: 'rgba(255,255,255,0.08)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardBody: {
        flex: 1,
    },
    propertyTags: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 4,
        marginVertical: 4,
    },
    cardTitle: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 14,
    },
    cardDesc: {
        color: '#9a9a9a',
        fontSize: 12,
        marginTop: 2,
    },
    cardRange: {
        color: lightTheme.blue,
        fontSize: 12,
        fontWeight: '600',
        marginTop: 4,
    },
    cardActions: {
        alignItems: 'flex-end',
        gap: 6,
        marginLeft: 8,
    },
    editBtn: {
        backgroundColor: lightTheme.blue,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 10,
        minWidth: 60,
        alignItems: 'center',
    },
    editBtnText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 12,
    },
    deleteBtn: {
        backgroundColor: lightTheme.close,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 10,
        marginLeft: 8,
        minWidth: 60,
        alignItems: 'center',
    },
    deleteBtnText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 12,
    },
});