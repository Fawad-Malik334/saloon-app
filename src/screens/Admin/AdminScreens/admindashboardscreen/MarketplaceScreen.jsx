// src/screens/admin/MarketplaceScreen.js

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
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useUser } from '../../../../context/UserContext';
import AddProductModal from './modals/AddProductModal';
import ProductOptionsModal from './modals/ProductOptionsModal';
import ProductDetailModal from './modals/ProductDetailModal'; // Your existing detail modal
import ConfirmationModal from './modals/ConfirmationModal';
import { useNavigation } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

// Import your local images (paths remain same, as requested)
import haircutImage from '../../../../assets/images/makeup.jpeg';
import manicureImage from '../../../../assets/images/hair.jpeg';
import pedicureImage from '../../../../assets/images/product.jpeg';
import hairColoringImage from '../../../../assets/images/eyeshadow.jpeg';
import userProfileImage from '../../../../assets/images/foundation.jpeg';
const userProfileImagePlaceholder = require('../../../../assets/images/foundation.jpeg');

// Static initial products data
const initialProductsData = [
    { id: '1', productName: 'Makeup', productImage: haircutImage, isHiddenFromEmployee: false,
        productDetails: [
            { id: '1_1', productDetailName: 'Hair growth water', price: '25', time: '30 min use', description: 'Basic haircut kit for all hair types.', image: haircutImage },
            { id: '1_2', productDetailName: 'Haigzart Oil', price: '35', time: '45 min learning', description: 'Professional scissors for layered cuts.', image: haircutImage },
            { id: '1_3', productDetailName: 'Hair', price: '15', time: '20 min charge', description: 'Hair clipper for children under 12.', image: haircutImage }
        ]
    },
    { id: '2', productName: 'powder', productImage: manicureImage, isHiddenFromEmployee: false,
        productDetails: [
            { id: '2_1', productDetailName: 'Eyeshadow', price: '30', time: '45 min application', description: 'Comprehensive nail care and polish kit.', image: manicureImage },
            { id: '2_2', productDetailName: 'Foundation', price: '45', time: '60 min dry time', description: 'Long-lasting gel polish application kit.', image: manicureImage },
            { id: '2_3', productDetailName: 'oil', price: '35', time: '50 min design', description: 'Classic white tips and nail art tools.', image: manicureImage }
        ]
    },
    { id: '3', productName: 'Hair', productImage: pedicureImage, isHiddenFromEmployee: false,
        productDetails: [
            { id: '3_1', productDetailName: 'Powder', price: '45', time: '60 min session', description: 'Foot spa and nail care with massage.', image: pedicureImage },
            { id: '3_2', productDetailName: 'Hair oil', price: '30', time: '30 min dry time', description: 'Quick nail shaping and polish.', image: pedicureImage }
        ]
    },
    { id: '4', productName: 'oil', productImage: hairColoringImage, isHiddenFromEmployee: false,
        productDetails: [
            { id: '4_1', productDetailName: 'Full Color Dye Pack', price: '80', time: '120 min application', description: 'Full hair coloring kit.', image: hairColoringImage },
            { id: '4_2', productDetailName: 'Highlighting Kit', price: '100', time: '150 min application', description: 'Adds dimension with highlights.', image: hairColoringImage },
            { id: '4_3', productDetailName: 'Root Touch-up Kit', price: '50', time: '90 min application', description: 'Covers new growth at the roots.', image: hairColoringImage }
        ]
    },
    { id: '5', productName: 'Hair Styling Product', productImage: haircutImage, isHiddenFromEmployee: false,
        productDetails: [{ id: '5_1', productDetailName: 'Strong Hold Gel', price: '25', time: '30 min hold', description: 'Basic styling gel', image: haircutImage }] },
    { id: '6', productName: 'Nail File Set', productImage: manicureImage, isHiddenFromEmployee: false,
        productDetails: [{ id: '6_1', productDetailName: 'Professional Nail File', price: '30', time: '45 min durability', description: 'Nail care and polish', image: manicureImage }] },
    { id: '7', productName: 'Foot Cream', productImage: pedicureImage, isHiddenFromEmployee: false,
        productDetails: [{ id: '7_1', productDetailName: 'Deep Moisturizing Cream', price: '45', time: '60 min absorption', description: 'Foot spa and nail care', image: pedicureImage }] },
    { id: '8', productName: 'Hair Bleach', productImage: hairColoringImage, isHiddenFromEmployee: false,
        productDetails: [{ id: '8_1', productDetailName: 'Hair Bleaching Powder', price: '80', time: '120 min processing', description: 'Full hair coloring', image: hairColoringImage }] },
    { id: '9', productName: 'Beard Trimmer', productImage: haircutImage, isHiddenFromEmployee: false,
        productDetails: [{ id: '9_1', productDetailName: 'Cordless Beard Trimmer', price: '25', time: '30 min battery', description: 'Basic haircut', image: haircutImage }] },
    { id: '10', productName: 'Cuticle Oil', productImage: manicureImage, isHiddenFromEmployee: false,
        productDetails: [{ id: '10_1', productDetailName: 'Nourishing Cuticle Oil', price: '30', time: '45 min absorption', description: 'Nail care and polish', image: manicureImage }] },
    { id: '11', productName: 'Callus Remover', productImage: pedicureImage, isHiddenFromEmployee: false,
        productDetails: [{ id: '11_1', productDetailName: 'Effective Callus Remover', price: '45', time: '60 min effect', description: 'Foot spa and nail care', image: pedicureImage }] },
    { id: '12', productName: 'Color Protection Shampoo', productImage: hairColoringImage, isHiddenFromEmployee: false,
        productDetails: [{ id: '12_1', productDetailName: 'Color Lock Shampoo', price: '80', time: '120 min protection', description: 'Full hair coloring', image: hairColoringImage }] },
    { id: '13', productName: 'Hair Spray', productImage: hairColoringImage, isHiddenFromEmployee: false,
        productDetails: [{ id: '13_1', productDetailName: 'Extra Hold Hair Spray', price: '80', time: '120 min hold', description: 'Full hair coloring', image: hairColoringImage }] },
    { id: '14', productName: 'Hair Brush Set', productImage: haircutImage, isHiddenFromEmployee: false,
        productDetails: [{ id: '14_1', productDetailName: 'Professional Brush Set', price: '25', time: '30 min styling', description: 'Basic haircut', image: haircutImage }] },
    { id: '15', productName: 'Foot Scrub', productImage: pedicureImage, isHiddenFromEmployee: false,
        productDetails: [{ id: '15_1', productDetailName: 'Exfoliating Foot Scrub', price: '45', time: '60 min exfoliation', description: 'Foot spa and nail care', image: pedicureImage }] },
    { id: '16', productName: 'Nail Clippers', productImage: manicureImage, isHiddenFromEmployee: false,
        productDetails: [{ id: '16_1', productDetailName: 'Stainless Steel Nail Clippers', price: '30', time: '45 min durability', description: 'Nail care and polish', image: manicureImage }] },
];


// ProductCard component to display individual product
const ProductCard = ({ product, onOptionsPress, onPress }) => {
    // Determine if the image source is a local asset or a URI
    const imageSource = typeof product.productImage === 'string' ? { uri: product.productImage } : product.productImage;

    return (
        <TouchableOpacity style={styles.productCard} onPress={() => onPress(product)}>
            <Image source={imageSource} style={styles.productImage} resizeMode="cover" />
            <Text style={styles.productName}>{product.productName}</Text>
            {product.isHiddenFromEmployee && (
                <View style={styles.hiddenBadge}>
                    <Text style={styles.hiddenBadgeText}>Hidden</Text>
                </View>
            )}
            <TouchableOpacity style={styles.cardOptionsButton} onPress={(event) => onOptionsPress(event, product)}>
                <Ionicons name="ellipsis-vertical" size={width * 0.025} color="#fff" />
            </TouchableOpacity>
        </TouchableOpacity>
    );
};

const MarketplaceScreen = () => {
    const navigation = useNavigation();
    const { userName } = useUser();

    const [addEditModalVisible, setAddEditModalVisible] = useState(false);
    const [userProducts, setUserProducts] = useState(initialProductsData);
    const [productToEdit, setProductToEdit] = useState(null);

    const [optionsModalVisible, setOptionsModalVisible] = useState(false);
    const [optionsModalPosition, setOptionsModalPosition] = useState({ top: 0, left: 0 });
    const [selectedProduct, setSelectedProduct] = useState(null);

    const [detailModalVisible, setDetailModalVisible] = useState(false); // State for your ProductDetailModal

    const [confirmModalVisible, setConfirmModalVisible] = useState(false);
    const [productToDelete, setProductToDelete] = useState(null);

    // Function to handle saving a new product or updating an existing one
    const handleSaveProduct = (productData) => {
        if (productData.id) {
            // It's an edit operation
            setUserProducts((prevProducts) =>
                prevProducts.map((product) =>
                    product.id === productData.id
                        ? { ...product, ...productData }
                        : product
                )
            );
            Alert.alert("Success", "Product updated successfully!");
        } else {
            // It's an add operation
            const newProduct = {
                id: Date.now().toString(),
                ...productData,
                isHiddenFromEmployee: false,
            };
            setUserProducts((prevProducts) => [...prevProducts, newProduct]);
            Alert.alert("Success", "Product added successfully!");
        }
        setAddEditModalVisible(false);
        setProductToEdit(null);
    };

    // Function to handle opening the ProductOptionsModal
    const handleCardOptionsPress = (event, product) => {
        const buttonX = event.nativeEvent.pageX;
        const buttonY = event.nativeEvent.pageY;

        const modalWidth = width * 0.15;
        const modalHeight = height * 0.2;

        let left = buttonX - modalWidth + 20;
        let top = buttonY - 10;

        // Basic boundary checks
        if (left < 0) left = 0;
        if (top < 0) top = 0;
        if (left + modalWidth > width) left = width - modalWidth - 10;
        if (top + modalHeight > height) top = height - modalHeight - 10;

        setOptionsModalPosition({ top, left });
        setSelectedProduct(product);
        setOptionsModalVisible(true);
    };

    // Function to handle selection of an option from ProductOptionsModal
    const handleOptionSelect = (option) => {
        setOptionsModalVisible(false); // Always close options modal
        if (!selectedProduct) return;

        switch (option) {
            case 'view':
                // Set the product to be viewed and open the ProductDetailModal
                // The ProductDetailModal should use the 'selectedProduct' state
                setDetailModalVisible(true);
                break;
            case 'edit':
                setProductToEdit(selectedProduct);
                setAddEditModalVisible(true);
                break;
            case 'delete':
                setProductToDelete(selectedProduct);
                setConfirmModalVisible(true);
                break;
            case 'hide':
                setUserProducts((prevProducts) =>
                    prevProducts.map((product) =>
                        product.id === selectedProduct.id
                            ? { ...product, isHiddenFromEmployee: !product.isHiddenFromEmployee }
                            : product
                    )
                );
                Alert.alert("Success", `Product visibility updated to ${!selectedProduct.isHiddenFromEmployee ? 'Hidden' : 'Visible'}.`);
                break;
            default:
                break;
        }
        // No need to clear selectedProduct immediately here if other modals still need it.
        // It's cleared when respective modals close or when a new product is selected.
    };

    // Function to confirm deletion
    const confirmDeleteProduct = () => {
        if (!productToDelete) return;
        setUserProducts((prevProducts) =>
            prevProducts.filter((product) => product.id !== productToDelete.id)
        );
        Alert.alert("Success", "Product deleted successfully!");
        setProductToDelete(null);
        setConfirmModalVisible(false);
    };

    // Function to handle navigation to SubMarketplaceScreen
    const handleProductCardPress = (product) => {
        navigation.navigate('SubMarketplace', { product: product });
    };

    const productsToDisplay = userProducts; // Your list of products to render

    return (
        <View style={styles.container}>
            <View style={styles.mainContent}>
                {/* Header Section */}
                            <View style={styles.header}>
                                <View style={styles.headerCenter}>
                                    <View style={styles.userInfo}>
                                        <Text style={styles.greeting}>Hello 👋</Text>
                                        <Text style={styles.userName}>{userName || 'Guest'}</Text>
                                    </View>
                                    <View style={styles.searchBarContainer}>
                                        <TextInput
                                            style={styles.searchInput}
                                            placeholder="Search anything"
                                            placeholderTextColor="#A9A9A9"
                                        />
                                        <Ionicons name="search" size={width * 0.027} color="#A9A9A9" style={styles.searchIcon} />
                                    </View>
                                </View>
                
                                <View style={styles.headerRight}>
                                    <TouchableOpacity style={styles.notificationButton}>
                                        <MaterialCommunityIcons name="bell-outline" size={width * 0.041} color="#fff" />
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.notificationButton}>
                                        <MaterialCommunityIcons name="alarm" size={width * 0.041} color="#fff" />
                                    </TouchableOpacity>
                                    <Image source={userProfileImagePlaceholder} style={styles.profileImage} resizeMode="cover" />
                                </View>
                            </View>
                {/* Products Title and Add New Products Button */}
                <View style={styles.productsHeader}>
                    <Text style={styles.productsTitle}>Products</Text>
                    <TouchableOpacity style={styles.addNewProductsButton} onPress={() => {
                        setProductToEdit(null);
                        setAddEditModalVisible(true);
                    }}>
                        <Text style={styles.addNewProductsButtonText}>Add New Products</Text>
                    </TouchableOpacity>
                </View>

                {/* Products Grid */}
                <ScrollView contentContainerStyle={styles.productsGridContainer}>
                    <View style={styles.productsGrid}>
                        {productsToDisplay.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                onOptionsPress={handleCardOptionsPress}
                                onPress={handleProductCardPress}
                            />
                        ))}
                    </View>
                </ScrollView>
            </View>

            {/* Modals */}
            <AddProductModal
                visible={addEditModalVisible}
                onClose={() => setAddEditModalVisible(false)}
                onSave={handleSaveProduct}
                initialProductData={productToEdit}
            />
            <ProductOptionsModal
                visible={optionsModalVisible}
                onClose={() => setOptionsModalVisible(false)}
                onSelectOption={handleOptionSelect}
                position={optionsModalPosition}
            />
            {/* THIS IS THE MODAL FOR VIEWING PRODUCT DETAILS */}
            <ProductDetailModal
                visible={detailModalVisible}
                onClose={() => setDetailModalVisible(false)}
                product={selectedProduct} // Pass the selected product to the ProductDetailModal
            />
            <ConfirmationModal
                visible={confirmModalVisible}
                onClose={() => setConfirmModalVisible(false)}
                onConfirm={confirmDeleteProduct}
                message={`Are you sure you want to delete "${productToDelete?.productName}"? This action cannot be undone.`}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1e1f20ff',
        paddingTop: height * 0.03,
        paddingHorizontal: width * 0.03,
    },
    mainContent: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#2A2D32',
    },
    loadingText: {
        color: '#fff',
        fontSize: width * 0.03,
    },
   header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: height * 0.02,
        borderBottomWidth: 1,
        borderBottomColor: '#3C3C3C',
        marginBottom: height * 0.02,
    },
    headerCenter: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        marginHorizontal: width * 0.02,
    },
    userInfo: {
        marginRight: width * 0.16,
    },
    greeting: {
        fontSize: width * 0.019,
        color: '#A9A9A9',
    },
    userName: {
        fontSize: width * 0.03,
        fontWeight: 'bold',
        color: '#fff',
    },
    searchBarContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2A2D32',
        borderRadius: 10,
        paddingHorizontal: width * 0.002,
        flex: 1,
        height: height * 0.04,
        borderWidth: 1,
        borderColor: '#4A4A4A',
    },
    searchIcon: {
        marginRight: width * 0.010,
    },
    searchInput: {
        flex: 1,
        color: '#fff',
        fontSize: width * 0.021,
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: width * 0.01,
    },
    notificationButton: {
        backgroundColor: '#2A2D32',
        borderRadius: 3,
        padding: width * 0.000001,
        marginRight: width * 0.015,
        height: width * 0.038,
        width: width * 0.038,
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileImage: {
        width: width * 0.058,
        height: width * 0.058,
        borderRadius: (width * 0.058) / 2,
    },
    productsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: height * 0.03,
        marginHorizontal: width * 0.01,
        borderBottomWidth: 1,
        borderBottomColor: '#3C3C3C',
        paddingBottom: height*0.03,
    },
    productsTitle: {
        fontSize: width * 0.035,
        fontWeight: 'bold',
        color: '#fff',
    },
    addNewProductsButton: {
        backgroundColor: '#A99226',
        paddingVertical: height * 0.012,
        paddingHorizontal: width * 0.035,
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
    },
    addNewProductsButtonText: {
        color: '#fff',
        fontSize: width * 0.018,
        fontWeight: '600',
    },
    productsGridContainer: {
        paddingBottom: height * 0.05,
    },
    productsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'flex-start',
    },
    productCard: {
        backgroundColor: '#3C3C3C',
        borderRadius: 3,
        width: 102,
        height: 170,
        marginRight: width * 0.01,
        marginBottom: height * 0.015,
        overflow: 'hidden',
        paddingBottom: height * 0.01,
        position: 'relative',
    },
    productImage: {
        width: 102,
        height: 120,
        borderRadius: 4.9,
        marginBottom: height * 0.01,
    },
    productName: {
        color: '#fff',
        fontSize: width * 0.018,
        fontWeight: '500',
        textAlign: 'center',
        paddingHorizontal: width * 0.01,
    },
    cardOptionsButton: {
        position: 'absolute',
        top: height * 0.002,
        right: width * 0.002,
        backgroundColor: '#424040ff',
        borderRadius: (width * 0.020 + width * 0.01) / 2,
        padding: width * 0.0015,
    },
    hiddenBadge: {
        position: 'absolute',
        top: 5,
        left: 5,
        backgroundColor: 'rgba(255, 0, 0, 0.7)',
        borderRadius: 3,
        paddingHorizontal: 5,
        paddingVertical: 2,
        zIndex: 1,
    },
    hiddenBadgeText: {
        color: '#fff',
        fontSize: width * 0.015,
        fontWeight: 'bold',
    },
});

export default MarketplaceScreen;