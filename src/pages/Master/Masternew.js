import React, { useState } from 'react';
import { View, Image, Alert, ScrollView, TextInput, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import axios from 'axios';
import { lightTheme } from '../../data';
import Button from '../../components/Elements/Button';
import PropertyTag, { parsePropertyTags, PROPERTY_TAG_OPTIONS } from '../../components/PropertyTag';
import { GetReq, PostReq, PutReq } from '../../apiCalls/api';
import PropertyList from './PropertyList';

const cloudName = 'dngvh3o0g';

const Masternew = () => {
    const [imageItems, setImageItems] = useState([]);
    const [showImgUp, setShowImgUp] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [editingPropertyId, setEditingPropertyId] = useState(null);
    const [refreshToken, setRefreshToken] = useState(0);
    const [propertyData, setPropertyData] = useState({
        pName: '',
        pDesc: '',
        pRange: '',
        tags: [],
    });

    const pickImage = async () => {
        const result = await launchImageLibrary({
            mediaType: 'photo',
            selectionLimit: 1,
            quality: 1,
        });

        if (!result.didCancel && !result.errorCode && result.assets?.length) {
            await uploadImage(result.assets[0].uri);
        }
    };

    const uploadImage = async (uri) => {
        const formData = new FormData();
        setUploading(true);
        formData.append('file', {
            uri,
            type: 'image/jpeg',
            name: uri.split('/').pop(),
        });
        formData.append('upload_preset', 'aysmaster');
        formData.append('cloud_name', cloudName);

        try {
            const response = await axios.post(
                `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
                formData,
                { headers: { 'Content-Type': 'multipart/form-data' } }
            );
            const uploadedUrl = response.data.url.replace('http://', 'https://');
            setImageItems(prev => [...prev, {
                key: `${Date.now()}-${uri}`,
                uri,
                uploadedUrl,
                existing: false,
            }]);
            Alert.alert('Upload Successful', 'Image successfully uploaded!');
        } catch (error) {
            Alert.alert('Upload Failed', 'Failed to upload image.');
            console.error('Error uploading image:', error);
        } finally {
            setUploading(false);
        }
    };

    const resetForm = () => {
        setImageItems([]);
        setPropertyData({ pName: '', pDesc: '', pRange: '', tags: [] });
        setEditingPropertyId(null);
        setShowImgUp(false);
    };

    const openAddMode = () => {
        if (showImgUp && !editingPropertyId) {
            setShowImgUp(false);
            return;
        }
        resetForm();
        setShowImgUp(true);
    };

    const openEditMode = async (property) => {
        setShowImgUp(true);
        setEditingPropertyId(property.idmaster);
        setPropertyData({
            pName: property.name || property.pName || '',
            pDesc: property.pdesc || property.pDesc || '',
            pRange: property.prange || property.pRange || '',
            tags: parsePropertyTags(property.tags ?? property.tag),
        });

        try {
            const response = await GetReq(`/master/${property.idmaster}`);
            const latest = response?.data;
            if (!latest) {
                throw new Error('Property not found');
            }
            setPropertyData({
                pName: latest.name || latest.pName || '',
                pDesc: latest.pdesc || latest.pDesc || '',
                pRange: latest.prange || latest.pRange || '',
                tags: parsePropertyTags(latest.tags ?? latest.tag),
            });
            const existingUrls = (latest.imgs || '').split(',').map(value => value.trim()).filter(Boolean);
            setImageItems(existingUrls.map((url, index) => ({
                key: `existing-${index}-${url}`,
                uri: url,
                uploadedUrl: url,
                existing: true,
            })));
        } catch (error) {
            Alert.alert('Could Not Load Property', 'Failed to load the latest property details.');
            resetForm();
            console.warn(error);
        }
    };

    const removeImage = (key) => {
        setImageItems(prev => prev.filter(item => item.key !== key));
    };

    const handleSubmitProperty = async () => {
        if (!propertyData.pName.trim() || !propertyData.pDesc.trim() || !propertyData.pRange.trim()) {
            Alert.alert('Missing Details', 'Name, description, and price range are required.');
            return;
        }
        if (!editingPropertyId && imageItems.length === 0) {
            Alert.alert('Image Required', 'Add at least one image for a new property.');
            return;
        }

        try {
            setSubmitting(true);
            const data = {
                pName: propertyData.pName,
                pDesc: propertyData.pDesc,
                pRange: propertyData.pRange,
                tags: propertyData.tags,
                imgs: imageItems.map(item => item.uploadedUrl).filter(Boolean).join(','),
            };
            const response = editingPropertyId
                ? await PutReq(`/master/${editingPropertyId}`, data)
                : await PostReq('/master', data);

            if (!response?.data) {
                throw new Error(editingPropertyId ? 'Property update failed' : 'Property creation failed');
            }
            Alert.alert(editingPropertyId ? 'Property Updated' : 'Property Added',
                'Property details submitted successfully!');
            resetForm();
            setRefreshToken(prev => prev + 1);
        } catch (error) {
            Alert.alert(
                editingPropertyId ? 'Update Failed' : 'Submission Failed',
                error.message || 'Could not save property.'
            );
            console.warn(error);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView
                style={[
                    styles.formScroll,
                    showImgUp ? styles.expandedFormScroll : styles.collapsedFormScroll,
                ]}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <Text style={styles.heading}>Property Management</Text>
                <Button
                    text={showImgUp ? 'Cancel' : 'Add New Property'}
                    action={openAddMode}
                    color={showImgUp ? lightTheme.close : lightTheme.blue}
                    txtcolor="#fff"
                    mwidth={'100%'}
                />
                {showImgUp && (
                    <View style={styles.formCard}>
                        <Text style={styles.formLabel}>{editingPropertyId ? 'Edit Property' : 'Property Details'}</Text>
                        <TextInput
                            onChangeText={(value) => setPropertyData(prev => ({ ...prev, pName: value }))}
                            value={propertyData.pName}
                            style={styles.input}
                            placeholder="Property Name"
                            placeholderTextColor="#999"
                        />
                        <TextInput
                            onChangeText={(value) => setPropertyData(prev => ({ ...prev, pDesc: value }))}
                            value={propertyData.pDesc}
                            style={[styles.input, styles.descriptionInput]}
                            placeholder="Property Description"
                            placeholderTextColor="#999"
                            multiline
                        />
                        <TextInput
                            onChangeText={(value) => setPropertyData(prev => ({ ...prev, pRange: value }))}
                            value={propertyData.pRange}
                            style={styles.input}
                            placeholder="Property Price Range"
                            placeholderTextColor="#999"
                        />
                        <View style={styles.tagSection}>
                            <Text style={styles.formLabel}>Property Highlight (optional)</Text>
                            <Text style={styles.tagHint}>Choose any labels to show on this property.</Text>
                            <View style={styles.tagOptions}>
                                <TouchableOpacity
                                    style={[styles.tagOption, propertyData.tags.length === 0 && styles.selectedTagOption, styles.noneTagOption]}
                                    onPress={() => setPropertyData(prev => ({ ...prev, tags: [] }))}
                                    disabled={submitting}
                                    accessibilityRole="button"
                                    accessibilityLabel="No property highlight"
                                    accessibilityState={{ selected: propertyData.tags.length === 0 }}
                                >
                                    <Text style={styles.noneTagText}>None</Text>
                                </TouchableOpacity>
                                {PROPERTY_TAG_OPTIONS.map(tag => (
                                    <TouchableOpacity
                                        key={tag}
                                        style={[styles.tagOption, propertyData.tags.includes(tag) && styles.selectedTagOption]}
                                        onPress={() => setPropertyData(prev => ({
                                            ...prev,
                                            tags: prev.tags.includes(tag)
                                                ? prev.tags.filter(selectedTag => selectedTag !== tag)
                                                : [...prev.tags, tag],
                                        }))}
                                        disabled={submitting}
                                        accessibilityRole="checkbox"
                                        accessibilityLabel={tag}
                                        accessibilityState={{ checked: propertyData.tags.includes(tag) }}
                                    >
                                        <PropertyTag tag={tag} small />
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                        {imageItems.length > 0 && (
                            <View style={styles.imagePreviewRow}>
                                {imageItems.map((item) => (
                                    <View key={item.key} style={styles.previewWrap}>
                                        <Image source={{ uri: item.uri }} style={styles.previewImg} />
                                        <TouchableOpacity
                                            style={styles.removeImageBtn}
                                            onPress={() => removeImage(item.key)}
                                            disabled={uploading || submitting}
                                        >
                                            <Text style={styles.removeImageText}>X</Text>
                                        </TouchableOpacity>
                                    </View>
                                ))}
                            </View>
                        )}
                        <Button
                            text={uploading ? 'Uploading...' : 'Pick Image'}
                            action={pickImage}
                            color={lightTheme.success}
                            txtcolor="#fff"
                            mwidth={'100%'}
                            disabled={uploading || submitting}
                        />
                        <Button
                            text={submitting ? 'Saving...' : (editingPropertyId ? 'Save Changes' : 'Submit this Property')}
                            action={handleSubmitProperty}
                            disabled={uploading || submitting}
                            color={lightTheme.blue}
                            txtcolor="#fff"
                            mwidth={'100%'}
                        />
                    </View>
                )}
            </ScrollView>
            <PropertyList
                style={styles.propertyList}
                onEdit={openEditMode}
                refreshToken={refreshToken}
            />
        </View>
    );
};

export default Masternew;

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    formScroll: { flexGrow: 0, flexShrink: 0 },
    collapsedFormScroll: { height: 160 },
    expandedFormScroll: { height: '55%' },
    propertyList: { paddingHorizontal: 16 },
    scrollContent: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 12 },
    heading: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 16 },
    formCard: {
        marginTop: 16,
        padding: 18,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        gap: 10,
    },
    formLabel: { color: '#fff', fontWeight: '600', fontSize: 15, marginBottom: 4 },
    tagSection: { marginTop: 4 },
    tagHint: { color: '#a6a6a6', fontSize: 12, marginTop: 2 },
    tagOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
    tagOption: {
        padding: 2,
        borderWidth: 2,
        borderColor: 'transparent',
        borderRadius: 20,
    },
    selectedTagOption: { borderColor: '#fff' },
    noneTagOption: {
        minHeight: 34,
        minWidth: 50,
        paddingHorizontal: 10,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.08)',
    },
    noneTagText: { color: '#fff', fontSize: 11, fontWeight: '600' },
    input: {
        borderColor: 'rgba(255,255,255,0.2)',
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
        color: '#fff',
        fontSize: 15,
    },
    descriptionInput: { minHeight: 70, textAlignVertical: 'top' },
    imagePreviewRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginVertical: 8,
    },
    previewWrap: { position: 'relative' },
    previewImg: { width: 90, height: 90, borderRadius: 10 },
    removeImageBtn: {
        position: 'absolute',
        top: -6,
        right: -6,
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: lightTheme.close,
        alignItems: 'center',
        justifyContent: 'center',
    },
    removeImageText: { color: '#fff', fontSize: 11, fontWeight: '700' },
});
