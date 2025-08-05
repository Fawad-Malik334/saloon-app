// src/screens/admin/SubMarketplaceScreen.js

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    TouchableOpacity,
    Image,
    ScrollView,
    TextInput,
    Alert,
    PixelRatio,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useUser } from '../../../../context/UserContext';
import Sidebar from '../../../../components/Sidebar';
import { useNavigation, useRoute } from '@react-navigation/native';

import AddProductDetailModal from './modals/AddProductDetailModal'; // Renamed modal import

// Import all necessary local images
import userProfileImage from '../../../../assets/images/kit.jpeg'; 
import womanBluntCutImage from '../../../../assets/images/coconut.jpeg';
import bobLobCutImage from '../../../../assets/images/growth.jpeg';
import mediumLengthLayerImage from '../../../../assets/images/onion.jpeg';
import vShapedCutImage from '../../../../assets/images/oil.jpeg';
import layerCutImage from '../../../../assets/images/growth.jpeg';
// Re-import images that might be used as generic fallbacks or in other specific product details
import haircutImage from '../../../../assets/images/makeup.jpeg'; // This maps to your 'haircut' concept
import manicureImage from '../../../../assets/images/hair.jpeg';   // This maps to your 'manicure' concept
import pedicureImage from '../../../../assets/images/product.jpeg'; // This maps to your 'pedicure' concept
import hairColoringImage from '../../../../assets/images/eyeshadow.jpeg';


const { width, height } = Dimensions.get('window');

const scale = width / 1280;
const normalize = (size) => Math.round(PixelRatio.roundToNearestPixel(size * scale));

// Renamed getSubServiceImage to getProductDetailImage and updated cases for product context
const getProductDetailImage = (productDetailName) => {
    switch (productDetailName) {
        case 'Standard Haircut Kit':
            return womanBluntCutImage;
        case 'Layered Cut Scissors Set':
            return layerCutImage;
        case 'Kids Hair Clipper':
            return bobLobCutImage;
        case 'Classic Manicure Kit':
            return mediumLengthLayerImage;
        case 'Gel Polish Collection':
            return vShapedCutImage;
        case 'French Nail Art Kit':
            return womanBluntCutImage;
        case 'Luxury Foot Spa Machine':
            return bobLobCutImage;
        case 'Express Pedicure Polish':
            return mediumLengthLayerImage;
        case 'Full Color Dye Pack':
            return vShapedCutImage;
        case 'Highlighting Kit':
            return layerCutImage;
        case 'Root Touch-up Kit':
            return womanBluntCutImage;
        case 'Strong Hold Gel':
            return haircutImage; // Used haircutImage for consistency
        case 'Professional Nail File':
            return manicureImage;
        case 'Deep Moisturizing Cream':
            return pedicureImage;
        case 'Hair Bleaching Powder':
            return hairColoringImage;
        case 'Cordless Beard Trimmer':
            return haircutImage;
        case 'Nourishing Cuticle Oil':
            return manicureImage;
        case 'Effective Callus Remover':
            return pedicureImage;
        case 'Color Lock Shampoo':
            return hairColoringImage;
        case 'Extra Hold Hair Spray':
            return hairColoringImage;
        case 'Professional Brush Set':
            return haircutImage;
        case 'Exfoliating Foot Scrub':
            return pedicureImage;
        case 'Stainless Steel Nail Clippers':
            return manicureImage;
        default:
            return userProfileImage; // Default fallback image
    }
};

// Renamed SubServiceCard to ProductDetailCard
const ProductDetailCard = ({ productDetail, onOptionsPress }) => {
    const detailName = productDetail?.productDetailName || 'N/A';
    const detailTime = productDetail?.time || 'N/A';
    const detailPrice = productDetail?.price != null ? String(productDetail.price) : 'N/A';

    // Prioritize productDetail.image if it exists and is valid (e.g., a URI string), otherwise use local map
    const imageSource = productDetail?.image && typeof productDetail.image === 'string'
        ? { uri: productDetail.image }
        : getProductDetailImage(detailName);

    return (
        <View style={styles.cardContainer}>
            <Image source={imageSource} style={styles.cardImage} />
            <View style={styles.cardInfo}>
                <Text style={styles.cardTitle} numberOfLines={1} ellipsizeMode="tail">
                    {detailName}
                </Text>
                <Text style={styles.cardDescription} numberOfLines={1} ellipsizeMode="tail">
                    {detailTime}
                </Text>
                <Text style={styles.cardPrice}>
                    {`$${detailPrice}`}
                </Text>
            </View>
            <View style={styles.cardActions}>
                <TouchableOpacity onPress={() => onOptionsPress('edit', productDetail)} style={styles.iconButton}>
                    <Ionicons name="create-outline" size={normalize(30)} color="#FFD700" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => onOptionsPress('delete', productDetail)} style={styles.iconButton}>
                    <Ionicons name="trash-outline" size={normalize(30)} color="#FFD700" />
                </TouchableOpacity>
            </View>
        </View>
    );
};

// Renamed SubServicesScreen to SubMarketplaceScreen
const SubMarketplaceScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();

    // Renamed 'service' to 'product' in route params
    const product = route.params?.product || {};
    // productId is only truly needed if you were making API calls based on it.
    // For local state, the `product` object itself contains the `productDetails`.
    // const productId = product.id || product._id;

    // FIX: Only destructure userName from useUser as no token/loading from context is used for API calls now
    const { userName } = useUser();

    const [addModalVisible, setAddModalVisible] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [selectedProductDetail, setSelectedProductDetail] = useState(null);

    // FIX: Initialize with product.productDetails directly. No apiLoading state needed.
    const [productDetails, setProductDetails] = useState(product.productDetails || []);
    // const [apiLoading, setApiLoading] = useState(false); // Removed apiLoading state

    // FIX: Removed useEffect for fetching, data is directly in state from route params.
    // We only need to set it once if the 'product' object changes, but given how navigation works,
    // it's usually stable after initial mount if navigated to.
    useEffect(() => {
        // This ensures that if the 'product' object itself changes (e.g., if navigating back and forth
        // with different products), the productDetails state is updated.
        // For purely in-memory operations, this is the "initial load".
        setProductDetails(product.productDetails || []);
    }, [product.productDetails]);


    // Renamed handleOptionSelect for product details
    const handleOptionSelect = (option, productDetail) => {
        setSelectedProductDetail(productDetail);

        if (option === 'edit') {
            setIsEditing(true);
            setAddModalVisible(true);
        } else if (option === 'delete') {
            Alert.alert(
                'Confirm Deletion',
                `Are you sure you want to delete "${productDetail?.productDetailName || 'this product detail'}"?`,
                [
                    {
                        text: 'Cancel',
                        style: 'cancel',
                        onPress: () => console.log('Delete cancelled'),
                    },
                    {
                        text: 'Delete',
                        style: 'destructive',
                        onPress: () => handleDeleteProductDetail(productDetail.id || productDetail._id),
                    },
                ],
                { cancelable: true }
            );
        }
    };

    // Renamed handleAddSubService to handleAddProductDetail
    const handleAddProductDetail = (newProductDetailData) => { // Removed async
        // FIX: Purely local state manipulation. No API call.
        const newProductDetail = {
            id: Date.now().toString(), // Generate a unique ID locally
            ...newProductDetailData,
        };
        setProductDetails((prevProductDetails) => [...prevProductDetails, newProductDetail]);
        setAddModalVisible(false);
        setIsEditing(false);
        setSelectedProductDetail(null);
        Alert.alert("Success", "Product detail added successfully!");
    };

    // Renamed handleUpdateSubService to handleUpdateProductDetail
    const handleUpdateProductDetail = (updatedProductDetailData) => { // Removed async
        // FIX: Purely local state manipulation. No API call.
        setProductDetails((prevProductDetails) =>
            prevProductDetails.map((detail) =>
                (detail.id === updatedProductDetailData.id || detail._id === updatedProductDetailData.id)
                    ? { ...detail, ...updatedProductDetailData } // Update with new data
                    : detail
            )
        );
        setAddModalVisible(false);
        setIsEditing(false);
        setSelectedProductDetail(null);
        Alert.alert("Success", "Product detail updated successfully!");
    };

    // Renamed handleDeleteSubService to handleDeleteProductDetail
    const handleDeleteProductDetail = (productDetailId) => { // Removed async
        // FIX: Purely local state manipulation. No API call.
        setProductDetails((prevProductDetails) =>
            prevProductDetails.filter((detail) => (detail.id || detail._id) !== productDetailId)
        );
        Alert.alert("Success", "Product detail deleted successfully!");
    };

    // FIX: No loading checks for API or context needed as all data is local/from route params
    // Removed `if (isLoading || apiLoading)` block. If your UserContext's `isLoading` is still
    // relevant for initial user data, ensure it's handled in a parent component or UserContext itself.
    // For this screen, all data is immediately available or manipulated locally.

    return (
        <View style={styles.container}>
            <Sidebar navigation={navigation} userName={userName} activeTab="Marketplace" />

            <View style={styles.mainContent}>
                <View style={styles.header}>
                    <View style={styles.userInfoContainer}>
                        <Text style={styles.greeting}>Hello 👋</Text>
                        <Text style={styles.userName}>{userName || 'Guest'}</Text>
                    </View>
                    <View style={styles.searchBarContainer}>
                        <Ionicons name="search" size={normalize(33)} color="#A9A9A9" style={styles.searchIcon} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search anything"
                            placeholderTextColor="#A9A9A9"
                        />
                    </View>
                    <TouchableOpacity style={styles.notificationButton}>
                        <Ionicons name="notifications-outline" size={normalize(28)} color="#fff" />
                    </TouchableOpacity>
                    <Image source={userProfileImage} style={styles.profileImage} resizeMode="cover" />
                </View>

                <View style={styles.productDetailsListHeader}>
                    <Text style={styles.productDetailsScreenTitle}>SubProducts</Text>
                    <TouchableOpacity
                        style={styles.addNewProductDetailsButton}
                        onPress={() => {
                            setIsEditing(false);
                            setSelectedProductDetail(null);
                            setAddModalVisible(true);
                        }}
                    >
                        <Text style={styles.addNewProductDetailsButtonText}>Add New Product</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView contentContainerStyle={styles.productDetailsGridContainer}>
                    <View style={styles.productDetailsGrid}>
                        {productDetails && productDetails.length > 0 ? (
                            productDetails.map((productDetail, index) => (
                                <View
                                    key={productDetail.id || productDetail._id || index}
                                    style={styles.cardWrapper}
                                >
                                    <ProductDetailCard
                                        productDetail={productDetail}
                                        onOptionsPress={handleOptionSelect}
                                    />
                                </View>
                            ))
                        ) : (
                            <Text style={styles.noProductDetailsText}>No product details available for this product.</Text>
                        )}
                    </View>
                </ScrollView>

                <AddProductDetailModal
                    visible={addModalVisible}
                    onClose={() => {
                        setAddModalVisible(false);
                        setIsEditing(false);
                        setSelectedProductDetail(null);
                    }}
                    onAddProductDetail={handleAddProductDetail}
                    onUpdateProductDetail={handleUpdateProductDetail}
                    initialProductDetailData={isEditing ? selectedProductDetail : null}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'row',
        backgroundColor: '#2A2D32',
    },
    // Removed loadingContainer and loadingText as no API loading is being shown
    mainContent: {
        flex: 1,
        paddingTop: normalize(50),
        paddingRight: normalize(40),
        paddingLeft: normalize(30),
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: normalize(50),
        marginRight: normalize(20),
    },
    userInfoContainer: {
        flex: 0.25,
    },
    greeting: {
        fontSize: normalize(28),
        color: '#A9A9A9',
    },
    userName: {
        fontSize: normalize(30),
        fontWeight: 'bold',
        color: '#fff',
    },
    searchBarContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2A2D32',
        borderRadius: normalize(10),
        paddingHorizontal: normalize(30),
        flex: 0.5,
        height: normalize(150),
    },
    searchIcon: {
        marginRight: normalize(10),
    },
    searchInput: {
        flex: 1,
        color: '#fff',
        fontSize: normalize(25),
    },
    notificationButton: {
        backgroundColor: '#161719',
        borderRadius: normalize(10),
        padding: normalize(12),
        marginLeft: normalize(20),
    },
    profileImage: {
        width: normalize(70),
        height: normalize(70),
        borderRadius: normalize(70) / 2,
        marginLeft: normalize(20),
    },
    productDetailsListHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: normalize(35),
        paddingRight: normalize(35),
    },
    productDetailsScreenTitle: {
        fontSize: normalize(39),
        fontWeight: 'bold',
        color: '#fff',
    },
    addNewProductDetailsButton: {
        backgroundColor: '#A99226',
        paddingVertical: normalize(22),
        paddingHorizontal: normalize(44),
        borderRadius: normalize(8),
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
        marginBottom: normalize(40),
    },
    addNewProductDetailsButtonText: {
        color: '#fff',
        fontSize: normalize(26),
        fontWeight: '600',
    },
    productDetailsGridContainer: {
        paddingBottom: normalize(60),
    },
    productDetailsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        paddingHorizontal: normalize(10),
        paddingVertical: normalize(30),
        gap: normalize(25),
    },
    cardWrapper: {
        width: '48%', // Adjusted for two columns with gap
        marginBottom: normalize(25),
    },
    cardContainer: {
        flex: 1,
        backgroundColor: '#1f1f1f',
        height: normalize(130),
        borderRadius: normalize(6),
        padding: normalize(20),
        flexDirection: 'row',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
        elevation: 4,
        alignItems: 'center',
    },
    cardImage: {
        width: normalize(120),
        height: normalize(120),
        borderRadius: normalize(8),
        marginRight: normalize(8),
        resizeMode: 'cover',
    },
    cardInfo: {
        flex: 1,
        justifyContent: 'space-between',
        height: '100%',
    },
    cardTitle: {
        fontSize: normalize(19),
        fontWeight: 'bold',
        color: '#fff',
    },
    cardDescription: {
        color: '#ccc',
        fontSize: normalize(19),
    },
    cardPrice: {
        color: '#FFD700',
        fontSize: normalize(19),
        fontWeight: 'bold',
        marginTop: 'auto',
    },
    cardActions: {
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignSelf: 'stretch',
        marginLeft: normalize(10),
        paddingVertical: normalize(4),
    },
    iconButton: {
        padding: normalize(11),
    },
    noProductDetailsText: {
        color: '#A9A9A9',
        fontSize: normalize(28),
        textAlign: 'center',
        marginTop: normalize(90),
        width: '100%',
    },
});

export default SubMarketplaceScreen;