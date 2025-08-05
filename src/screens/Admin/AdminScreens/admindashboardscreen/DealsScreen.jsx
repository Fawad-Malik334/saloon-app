import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    TouchableOpacity,
    Image,
    ScrollView,
    TextInput,
    Modal, // Import Modal for custom alerts
    ActivityIndicator, // Still useful for simulated loading or future local persistence
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
 import { useUser } from '../../../../context/UserContext'; 
 import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

// Assuming these modal files will be created/adapted similar to product ones
import AddDealModal from './modals/AddDealModal';
import DealOptionsModal from './modals/DealOptionsModal';
import DealDetailModal from './modals/DealDetailModal';
import ConfirmationModal from './modals/ConfirmationModal';

const { width, height } = Dimensions.get('window');

// Import your local images (ensure these paths are correct for your project structure)
import bridalDealImage from '../../../../assets/images/makeup.jpeg';
import keratinImage from '../../../../assets/images/hair.jpeg';
import studentDiscountImage from '../../../../assets/images/product.jpeg';
import colorBundleImage from '../../../../assets/images/eyeshadow.jpeg';
const userProfileImagePlaceholder = require('../../../../assets/images/foundation.jpeg');
import userProfileImage from '../../../../assets/images/foundation.jpeg'; // Assuming this is for the profile picture

// Static initial deals data
const initialStaticDealsData = [
    {
        id: 'static-d1',
        dealName: 'Bridal Deal & Spa',
        dealImage: bridalDealImage,
        price: '1,200',
        description: 'Luxurious package for brides including spa treatments.',
        isHiddenFromEmployee: false,
        isStatic: true, // Flag to mark static deals
    },
    {
        id: 'static-d2',
        dealName: 'Keratin Treatment',
        dealImage: keratinImage,
        price: '1,200',
        description: 'Smooth and frizz-free hair with our premium keratin treatment.',
        isHiddenFromEmployee: false,
        isStatic: true,
    },
    {
        id: 'static-d3',
        dealName: 'Student Discounts',
        dealImage: studentDiscountImage,
        price: '1,200',
        description: 'Special offers for students on various salon services.',
        isHiddenFromEmployee: false,
        isStatic: true,
    },
    {
        id: 'static-d4',
        dealName: 'Colour Bundle',
        dealImage: colorBundleImage,
        price: '268',
        description: 'Get a complete hair coloring package with highlights.',
        isHiddenFromEmployee: false,
        isStatic: true,
    },
    {
        id: 'static-d5',
        dealName: 'Complete Hair Care',
        dealImage: colorBundleImage,
        price: '999',
        description: 'Shampoo, conditioner, and styling.',
        isHiddenFromEmployee: false,
        isStatic: true,
    },
    {
        id: 'static-d6',
        dealName: 'Spa Day Package',
        dealImage: studentDiscountImage,
        price: '1500',
        description: 'Full body massage and facial.',
        isHiddenFromEmployee: false,
        isStatic: true,
    },
];

// DealCard component to display individual deal
const DealCard = ({ deal, onOptionsPress, onPress }) => {
    // Determine if the image source is a local asset or a URI (though now only local assets are used)
    const imageSource = typeof deal.dealImage === 'string' ? { uri: deal.dealImage } : deal.dealImage;

    return (
        <TouchableOpacity style={styles.dealCard} onPress={() => onPress(deal)}>
            <Image source={imageSource} style={styles.dealImage} resizeMode="cover" />
            <View style={styles.dealInfo}>
                <Text style={styles.dealName}>{deal.dealName}</Text>
                {deal.description && <Text style={styles.dealDescription}>{deal.description}</Text>}
                <Text style={styles.dealPriceLabel}>Price: <Text style={styles.dealPriceValue}>${deal.price}</Text></Text>
                <TouchableOpacity style={styles.addToCartButton}>
                    <Text style={styles.addToCartButtonText}>Add To Cart</Text>
                </TouchableOpacity>
            </View>

            {deal.isHiddenFromEmployee && (
                <View style={styles.hiddenBadge}>
                    <Text style={styles.hiddenBadgeText}>Hidden</Text>
                </View>
            )}
            {/* Options button only for non-static deals */}
            {!deal.isStatic && (
                <TouchableOpacity style={styles.cardOptionsButton} onPress={(event) => onOptionsPress(event, deal)}>
                    <Ionicons name="ellipsis-vertical" size={width * 0.025} color="#fff" />
                </TouchableOpacity>
            )}
        </TouchableOpacity>
    );
};

const DealsScreen = () => {
    // const { userName } = useUser(); // Removed useUser context
    const userName = "Admin"; // Placeholder for userName

    // State for managing deals - now completely local
    const [deals, setDeals] = useState(initialStaticDealsData);
    const [loading, setLoading] = useState(false); // No API, so no real loading, but can simulate
    const [error, setError] = useState(null); // No API, so no real errors, but can simulate

    // Modals states
    const [addEditModalVisible, setAddEditModalVisible] = useState(false);
    const [dealToEdit, setDealToEdit] = useState(null);

    const [optionsModalVisible, setOptionsModalVisible] = useState(false);
    const [optionsModalPosition, setOptionsModalPosition] = useState({ top: 0, left: 0 });
    const [selectedDeal, setSelectedDeal] = useState(null);

    const [detailModalVisible, setDetailModalVisible] = useState(false);
    const [confirmModalVisible, setConfirmModalVisible] = useState(false);
    const [dealToDelete, setDealToDelete] = useState(null);

    // Custom Alert Modal States
    const [customAlertVisible, setCustomAlertVisible] = useState(false);
    const [customAlertMessage, setCustomAlertMessage] = useState('');
    const [customAlertAction, setCustomAlertAction] = useState(null);

    // Function to show custom alert
    const showCustomAlert = (message, action = null) => {
        setCustomAlertMessage(message);
        setCustomAlertAction(() => action); // Store action to be called on OK
        setCustomAlertVisible(true);
    };

    // Function to hide custom alert
    const hideCustomAlert = () => {
        setCustomAlertVisible(false);
        setCustomAlertMessage('');
        if (customAlertAction) {
            customAlertAction();
            setCustomAlertAction(null);
        }
    };

    // Simulate initial loading (optional, can be removed if not needed)
    useEffect(() => {
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            // No API call, so initialStaticDealsData is already set.
            // If you had more complex local data initialization, it would go here.
        }, 500); // Simulate a brief loading time
    }, []);

    // Handle Save (Add/Edit) Deal - now purely local state management
    const handleSaveDeal = (dealData) => {
        setAddEditModalVisible(false); // Close modal immediately
        setDealToEdit(null); // Clear edit state

        if (dealData.id && !dealData.id.startsWith('static-')) {
            // It's an edit operation for a dynamically added deal
            setDeals((prevDeals) =>
                prevDeals.map((deal) =>
                    deal.id === dealData.id ? { ...deal, ...dealData } : deal
                )
            );
            showCustomAlert("Deal updated successfully!");
        } else {
            // It's an add operation
            const newId = `dynamic-${Date.now()}`; // Generate a unique ID for new deals
            const newDeal = { ...dealData, id: newId, isStatic: false }; // Mark as non-static
            setDeals((prevDeals) => [...prevDeals, newDeal]);
            showCustomAlert("Deal added successfully!");
        }
    };

    // Function to handle opening the DealOptionsModal
    const handleCardOptionsPress = (event, deal) => {
        // Only allow options for non-static deals
        if (deal.isStatic) {
            showCustomAlert("Static deals cannot be edited or deleted.");
            return;
        }

        const buttonX = event.nativeEvent.pageX;
        const buttonY = event.nativeEvent.pageY;

        const modalWidth = width * 0.15;
        const modalHeight = height * 0.2; // Adjust height for options if needed

        let left = buttonX - modalWidth + 20;
        let top = buttonY - 10;

        // Basic boundary checks
        if (left < 0) left = 0;
        if (top < 0) top = 0;
        if (left + modalWidth > width) left = width - modalWidth - 10;
        if (top + modalHeight > height) top = height - modalHeight - 10;

        setOptionsModalPosition({ top, left });
        setSelectedDeal(deal);
        setOptionsModalVisible(true);
    };

    // Function to handle selection of an option from DealOptionsModal
    const handleOptionSelect = (option) => {
        setOptionsModalVisible(false); // Always close options modal
        if (!selectedDeal) return;

        // Check for static deals and prevent operations
        if (selectedDeal.isStatic && (option === 'edit' || option === 'delete' || option === 'hide')) {
            showCustomAlert(`You cannot "${option}" a static deal.`);
            return;
        }

        switch (option) {
            case 'view':
                setDetailModalVisible(true);
                break;
            case 'edit':
                setDealToEdit(selectedDeal);
                setAddEditModalVisible(true);
                break;
            case 'delete':
                setDealToDelete(selectedDeal);
                setConfirmModalVisible(true);
                break;
            case 'hide':
                // Update local state for 'hide'
                setDeals((prevDeals) =>
                    prevDeals.map((deal) =>
                        deal.id === selectedDeal.id
                            ? { ...deal, isHiddenFromEmployee: !deal.isHiddenFromEmployee }
                            : deal
                    )
                );
                showCustomAlert(`Deal visibility updated to ${!selectedDeal.isHiddenFromEmployee ? 'Hidden' : 'Visible'}.`);
                break;
            default:
                break;
        }
    };

    // Confirm Deletion - now purely local state management
    const confirmDeleteDeal = () => {
        if (!dealToDelete || dealToDelete.isStatic) {
            showCustomAlert("Cannot delete static or invalid deal.");
            setConfirmModalVisible(false);
            return;
        }

        setDeals((prevDeals) =>
            prevDeals.filter((deal) => deal.id !== dealToDelete.id)
        );
        showCustomAlert("Deal deleted successfully!");
        setDealToDelete(null);
        setConfirmModalVisible(false);
    };

    // Function to handle pressing a DealCard (opens detail modal)
    const handleDealCardPress = (deal) => {
        setSelectedDeal(deal);
        setDetailModalVisible(true);
    };

    // Deals to display are now the 'deals' state
    const dealsToDisplay = deals;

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
                {/* Deals Title and Add New Deal Button */}
                <View style={styles.dealsHeader}>
                    <Text style={styles.dealsTitle}>Deals</Text>
                    <TouchableOpacity style={styles.addNewDealButton} onPress={() => {
                        setDealToEdit(null); // Clear any previous edit data
                        setAddEditModalVisible(true);
                    }}>
                        <Text style={styles.addNewDealButtonText}>Add New Deal</Text>
                    </TouchableOpacity>
                </View>

                {/* Deals Grid */}
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#A99226" />
                        <Text style={styles.loadingText}>Loading Deals...</Text>
                    </View>
                ) : (
                    <ScrollView contentContainerStyle={styles.dealsGridContainer}>
                        <View style={styles.dealsGrid}>
                            {dealsToDisplay.map((deal) => (
                                <DealCard
                                    key={deal.id}
                                    deal={deal}
                                    onOptionsPress={handleCardOptionsPress}
                                    onPress={handleDealCardPress}
                                />
                            ))}
                        </View>
                    </ScrollView>
                )}
            </View>

            {/* Modals */}
            <AddDealModal
                visible={addEditModalVisible}
                onClose={() => {
                    setAddEditModalVisible(false);
                    setDealToEdit(null);
                }}
                onSave={handleSaveDeal}
                initialDealData={dealToEdit}
            />
            <DealOptionsModal
                visible={optionsModalVisible}
                onClose={() => setOptionsModalVisible(false)}
                onSelectOption={handleOptionSelect}
                position={optionsModalPosition}
            />
            <DealDetailModal
                visible={detailModalVisible}
                onClose={() => setDetailModalVisible(false)}
                deal={selectedDeal}
            />
            <ConfirmationModal
                visible={confirmModalVisible}
                onClose={() => setConfirmModalVisible(false)}
                onConfirm={confirmDeleteDeal}
                message={`Are you sure you want to delete "${dealToDelete?.dealName}"? This action cannot be undone.`}
            />

            {/* Custom Alert Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={customAlertVisible}
                onRequestClose={hideCustomAlert}
            >
                <View style={styles.customAlertCenteredView}>
                    <View style={styles.customAlertModalView}>
                        <Text style={styles.customAlertModalText}>{customAlertMessage}</Text>
                        <TouchableOpacity
                            style={styles.customAlertCloseButton}
                            onPress={hideCustomAlert}
                        >
                            <Text style={styles.customAlertCloseButtonText}>OK</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const CARD_SPACING = width * 0.03;
const NUM_COLUMNS = 3;
const CARD_WIDTH = (width - CARD_SPACING * (NUM_COLUMNS + 8)) / NUM_COLUMNS;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1e1f20ff',
        paddingTop: height * 0.03,
        paddingHorizontal: CARD_SPACING,
    },
    mainContent: {
        flex: 1,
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
    dealsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: height * 0.03,
         borderBottomWidth: 1,
        borderBottomColor: '#3C3C3C',
        paddingBottom: height*0.03,
    },
    dealsTitle: {
        fontSize: width * 0.035,
        fontWeight: 'bold',
        color: '#fff',
    },
    addNewDealButton: {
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
    addNewDealButtonText: {
        color: '#fff',
        fontSize: width * 0.018,
        fontWeight: '600',
    },
    dealsGridContainer: {
        paddingBottom: height * 0.05,
    },
    dealsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    dealCard: {
        backgroundColor: '#3C3C3C',
        borderRadius: 5,
        borderColor: '#868484ff',
        width: CARD_WIDTH,
        marginBottom: height * 0.027,
        overflow: 'hidden',
        position: 'relative',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    dealImage: {
        width: '100%',
        height: height * 0.14,
        borderTopLeftRadius: 5,
        borderTopRightRadius: 5,
    },
    dealInfo: {
        padding: width * 0.02,
    },
    dealName: {
        color: '#fff',
        fontSize: width * 0.021,
        fontWeight: '600',
        marginBottom: height * 0.005,
    },
    dealDescription: {
        color: '#A9A9A9',
        fontSize: width * 0.014,
        marginBottom: height * 0.005,
    },
    dealPriceLabel: {
        color: '#A9A9A9',
        fontSize: width * 0.022,
    },
    dealPriceValue: {
        color: '#fff',
        marginLeft: width * 0.05,
        fontWeight: 'bold',
    },
    addToCartButton: {
        backgroundColor: '#A99226',
        borderRadius: 4,
        paddingVertical: height * 0.01,
        alignItems: 'center',
        marginTop: height * 0.01,
    },
    addToCartButtonText: {
        color: '#fff',
        fontSize: width * 0.016,
        fontWeight: '600',
    },
    cardOptionsButton: {
        position: 'absolute',
        top: height * 0.002,
        right: width * 0.002,
        backgroundColor: '#424040ff',
        borderRadius: width * 0.02,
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
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        color: '#fff',
        marginTop: 10,
        fontSize: width * 0.02,
    },
    // Styles for custom alert modal
    customAlertCenteredView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)', // Dim background
    },
    customAlertModalView: {
        margin: 20,
        backgroundColor: '#1F1F1F',
        borderRadius: 10,
        padding: 35,
        alignItems: 'center',
        elevation: 5,
    },
    customAlertModalText: {
        marginBottom: 15,
        textAlign: 'center',
        color: '#fff',
        fontSize: width * 0.02,
    },
    customAlertCloseButton: {
        backgroundColor: '#A98C27',
        borderRadius: 5,
        padding: 10,
        elevation: 2,
    },
    customAlertCloseButtonText: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
    },
});

export default DealsScreen;
