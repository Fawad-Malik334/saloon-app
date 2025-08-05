import React, { useState } from 'react';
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
import { useUser } from '../../../context/UserContext';
import AddServiceModal from './modals/AddServiceModal';
import ServiceDetailModal from './modals/ServiceDetailModal';
import ConfirmationModal from './modals/ConfirmationModal';
import { useNavigation } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

// Import your local images
import haircutImage from '../../../assets/images/haircut.jpeg';
import manicureImage from '../../../assets/images/manicure.jpeg';
import pedicureImage from '../../../assets/images/pedicure.jpeg';
import hairColoringImage from '../../../assets/images/color.jpeg';
const userProfileImagePlaceholder = require('../../../assets/images/logo.png');

// Helper function to get image source (local asset number or URI string)
const getDisplayImageSource = (image) => {
    if (typeof image === 'string') {
        return { uri: image };
    } else if (typeof image === 'number') {
        return image;
    }
    return null;
};

// Static initial services data
const initialServicesData = [
    {
        id: '1', name: 'Haircut', image: haircutImage, isHiddenFromEmployee: false,
        subServices: [
            { id: 'sub1-1', subServiceName: 'Standard Haircut', price: '25', time: '30 min', description: 'Basic haircut for all hair types.' },
            { id: 'sub1-2', subServiceName: 'Layered Cut', price: '35', time: '45 min', description: 'Adds volume and movement with layers.' },
            { id: 'sub1-3', subServiceName: 'Kids Haircut', price: '15', time: '20 min', description: 'Haircut for children under 12.' }
        ]
    },
    {
        id: '2', name: 'Manicure', image: manicureImage, isHiddenFromEmployee: false,
        subServices: [
            { id: 'sub2-1', subServiceName: 'Classic Manicure', price: '30', time: '45 min', description: 'Nail care and polish.' },
            { id: 'sub2-2', subServiceName: 'Gel Manicure', price: '45', time: '60 min', description: 'Long-lasting gel polish application.' },
            { id: 'sub2-3', subServiceName: 'French Manicure', price: '35', time: '50 min', description: 'Classic white tips on natural nails.' }
        ]
    },
    {
        id: '3', name: 'Pedicure', image: pedicureImage, isHiddenFromEmployee: false,
        subServices: [
            { id: 'sub3-1', subServiceName: 'Spa Pedicure', price: '45', time: '60 min', description: 'Foot spa and nail care with massage.' },
            { id: 'sub3-2', subServiceName: 'Express Pedicure', price: '30', time: '30 min', description: 'Quick nail shaping and polish.' }
        ]
    },
    {
        id: '4', name: 'Hair Coloring', image: hairColoringImage, isHiddenFromEmployee: false,
        subServices: [
            { id: 'sub4-1', subServiceName: 'Full Color', price: '80', time: '120 min', description: 'Full hair coloring.' },
            { id: 'sub4-2', subServiceName: 'Highlights', price: '100', time: '150 min', description: 'Adds dimension with highlights.' },
            { id: 'sub4-3', subServiceName: 'Root Touch-up', price: '50', time: '90 min', description: 'Covers new growth at the roots.' }
        ]
    },
    {
        id: '5', name: 'Haircut', image: haircutImage, isHiddenFromEmployee: false,
        subServices: [{ id: 'sub5-1', subServiceName: 'Standard Haircut', price: '25', time: '30 min', description: 'Basic haircut' }]
    },
    {
        id: '6', name: 'Manicure', image: manicureImage, isHiddenFromEmployee: false,
        subServices: [{ id: 'sub6-1', subServiceName: 'Classic Manicure', price: '30', time: '45 min', description: 'Nail care and polish' }]
    },
    {
        id: '7', name: 'Pedicure', image: pedicureImage, isHiddenFromEmployee: false,
        subServices: [{ id: 'sub7-1', subServiceName: 'Spa Pedicure', price: '45', time: '60 min', description: 'Foot spa and nail care' }]
    },
    {
        id: '8', name: 'Hair Coloring', image: hairColoringImage, isHiddenFromEmployee: false,
        subServices: [{ id: 'sub8-1', subServiceName: 'Full Color', price: '80', time: '120 min', description: 'Full hair coloring' }]
    },
    {
        id: '9', name: 'Haircut', image: haircutImage, isHiddenFromEmployee: false,
        subServices: [{ id: 'sub9-1', subServiceName: 'Standard Haircut', price: '25', time: '30 min', description: 'Basic haircut' }]
    },
    {
        id: '10', name: 'Manicure', image: manicureImage, isHiddenFromEmployee: false,
        subServices: [{ id: 'sub10-1', subServiceName: 'Classic Manicure', price: '30', time: '45 min', description: 'Nail care and polish' }]
    },
    {
        id: '11', name: 'Pedicure', image: pedicureImage, isHiddenFromEmployee: false,
        subServices: [{ id: 'sub11-1', subServiceName: 'Spa Pedicure', price: '45', time: '60 min', description: 'Foot spa and nail care' }]
    },
    {
        id: '12', name: 'Hair Coloring', image: hairColoringImage, isHiddenFromEmployee: false,
        subServices: [{ id: 'sub12-1', subServiceName: 'Full Color', price: '80', time: '120 min', description: 'Full hair coloring' }]
    },
    {
        id: '13', name: 'Hair Coloring', image: hairColoringImage, isHiddenFromEmployee: false,
        subServices: [{ id: 'sub13-1', subServiceName: 'Full Color', price: '80', time: '120 min', description: 'Full hair coloring' }]
    },
    {
        id: '14', name: 'Haircut', image: haircutImage, isHiddenFromEmployee: false,
        subServices: [{ id: 'sub14-1', subServiceName: 'Standard Haircut', price: '25', time: '30 min', description: 'Basic haircut' }]
    },
    {
        id: '15', name: 'Pedicure', image: pedicureImage, isHiddenFromEmployee: false,
        subServices: [{ id: 'sub15-1', subServiceName: 'Spa Pedicure', price: '45', time: '60 min', description: 'Foot spa and nail care' }]
    },
    {
        id: '16', name: 'Manicure', image: manicureImage, isHiddenFromEmployee: false,
        subServices: [{ id: 'sub16-1', subServiceName: 'Classic Manicure', price: '30', time: '45 min', description: 'Nail care and polish' }]
    },
];

// ServiceCard component to display individual service
const ServiceCard = ({ service, onPress }) => {
    return (
        <TouchableOpacity style={styles.serviceCard} onPress={() => onPress(service)}>
            {service.image ? (
                <Image source={getDisplayImageSource(service.image)} style={styles.serviceImage} resizeMode="cover" />
            ) : (
                <View style={styles.noServiceImage}>
                    <Ionicons name="image-outline" size={40} color="#999" />
                    <Text style={styles.noImageText}>No Image</Text>
                </View>
            )}
            <Text style={styles.serviceName}>{service.name}</Text>
            {service.isHiddenFromEmployee && (
                <View style={styles.hiddenBadge}>
                    <Text style={styles.hiddenBadgeText}>Hidden</Text>
                </View>
            )}
        </TouchableOpacity>
    );
};

const HomeScreen = () => {
    const navigation = useNavigation();
    const { userName, userEmail, userPassword, isLoading } = useUser();
    const [addEditModalVisible, setAddEditModalVisible] = useState(false);
    const [userServices, setUserServices] = useState(initialServicesData);
    const [serviceToEdit, setServiceToEdit] = useState(null);

    const [detailModalVisible, setDetailModalVisible] = useState(false);
    const [selectedService, setSelectedService] = useState(null);

    const [confirmModalVisible, setConfirmModalVisible] = useState(false);
    const [serviceToDelete, setServiceToDelete] = useState(null);


    // Function to handle saving a new service or updating an existing one
    const handleSaveService = (serviceData) => {
        // Map serviceData (from modal) to your HomeScreen's service structure
        const formattedService = {
            id: serviceData.id || Date.now().toString(),
            name: serviceData.serviceName,
            image: serviceData.serviceImage,
            subServices: serviceData.subServices,
            isHiddenFromEmployee: serviceData.isHiddenFromEmployee,
        };

        if (serviceData.id) {
            // It's an edit operation
            setUserServices((prevServices) =>
                prevServices.map((service) =>
                    service.id === formattedService.id
                        ? formattedService
                        : service
                )
            );
            Alert.alert("Success", `${formattedService.name} updated successfully!`);
        } else {
            // It's an add operation
            setUserServices((prevServices) => [...prevServices, formattedService]);
            Alert.alert("Success", `${formattedService.name} added successfully!`);
        }
        setAddEditModalVisible(false);
        setServiceToEdit(null);
    };

    // Function to confirm deletion
    const confirmDeleteService = () => {
        if (serviceToDelete) {
            setUserServices((prevServices) =>
                prevServices.filter((service) => service.id !== serviceToDelete.id)
            );
            Alert.alert("Success", `Service "${serviceToDelete.name}" deleted successfully!`);
            setServiceToDelete(null);
        }
        setConfirmModalVisible(false);
    };

    // Function to handle navigation to SubHome screen
    const handleServiceCardPress = (service) => {
        navigation.navigate('SubHome', { service: service });
    };

    const servicesToDisplay = userServices;

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>Loading user data...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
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

            {/* Services Grid */}
            <ScrollView contentContainerStyle={styles.servicesGridContainer}>
                <View style={styles.servicesGrid}>
                    {servicesToDisplay.map((service) => (
                        <ServiceCard
                            key={service.id}
                            service={service}
                            onPress={handleServiceCardPress}
                        />
                    ))}
                </View>
            </ScrollView>

            {/* Add/Edit Service Modal Component */}
            <AddServiceModal
                visible={addEditModalVisible}
                onClose={() => {
                    setAddEditModalVisible(false);
                    setServiceToEdit(null);
                }}
                onSave={handleSaveService}
                initialServiceData={serviceToEdit}
            />

            {/* Service Detail Modal Component */}
            <ServiceDetailModal
                visible={detailModalVisible}
                onClose={() => setDetailModalVisible(false)}
                service={selectedService}
            />

            {/* Confirmation Modal Component for Delete */}
            <ConfirmationModal
                visible={confirmModalVisible}
                onClose={() => setConfirmModalVisible(false)}
                onConfirm={confirmDeleteService}
                message={`Are you sure you want to delete "${serviceToDelete?.name}"? This action cannot be undone.`}
            />
        </View>
    );
};
export default HomeScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1e1f20ff',
        paddingTop: height * 0.03,
        paddingRight: width * 0.03,
        paddingLeft: 0,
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
    servicesHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: height * 0.03,
        marginHorizontal: width * 0.01,
        borderBottomWidth: 1,
        borderBottomColor: '#3C3C3C',
        paddingBottom: height * 0.01,
    },
    servicesTitle: {
        fontSize: width * 0.035,
        fontWeight: 'bold',
        color: '#fff',
    },
    addNewServicesButton: {
        backgroundColor: '#A99226',
        paddingVertical: height * 0.006,
        paddingHorizontal: width * 0.037,
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
    },
    addNewServicesButtonText: {
        color: '#fff',
        fontSize: width * 0.026,
        fontWeight: '500',
    },
    servicesGridContainer: {
        paddingBottom: height * 0.05,
        paddingHorizontal: width * 0.02,
        flexGrow: 1,
    },
    servicesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'flex-start',
    },
    serviceCard: {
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
    serviceImage: {
        width: 102,
        height: 120,
        borderRadius: 4.9,
        marginBottom: height * 0.01,
    },
    noServiceImage: {
        width: 102,
        height: 120,
        borderRadius: 4.9,
        marginBottom: height * 0.01,
        backgroundColor: '#2c2c2c',
        justifyContent: 'center',
        alignItems: 'center',
    },
    noImageText: {
        color: '#999',
        fontSize: width * 0.015,
        marginTop: 5,
    },
    serviceName: {
        color: '#fff',
        fontSize: width * 0.018,
        fontWeight: '500',
        textAlign: 'center',
        paddingHorizontal: width * 0.01,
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