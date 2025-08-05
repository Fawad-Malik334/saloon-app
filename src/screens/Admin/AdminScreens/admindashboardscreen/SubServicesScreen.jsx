// src/screens/admin/SubServicesScreen.js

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

import AddSubServiceModal from './modals/AddSubServiceModal';

import userProfileImage from '../../../../assets/images/cut.jpeg';
import womanBluntCutImage from '../../../../assets/images/cut.jpeg';
import bobLobCutImage from '../../../../assets/images/color.jpeg';
import mediumLengthLayerImage from '../../../../assets/images/haircut.jpeg';
import vShapedCutImage from '../../../../assets/images/manicure.jpeg';
import layerCutImage from '../../../../assets/images/pedicure.jpeg';

const { width, height } = Dimensions.get('window');

const scale = width / 1280;
const normalize = (size) => Math.round(PixelRatio.roundToNearestPixel(size * scale));

const getSubServiceImage = (subServiceName) => {
  switch (subServiceName) {
    case 'Standard Haircut':
      return womanBluntCutImage;
    case 'Layered Cut':
      return layerCutImage;
    case 'Kids Haircut':
      return bobLobCutImage;
    case 'Classic Manicure':
      return mediumLengthLayerImage;
    case 'Gel Manicure':
      return vShapedCutImage;
    case 'French Manicure':
      return womanBluntCutImage;
    case 'Spa Pedicure':
      return bobLobCutImage;
    case 'Express Pedicure':
      return mediumLengthLayerImage;
    case 'Full Color':
      return vShapedCutImage;
    case 'Highlights':
      return layerCutImage;
    case 'Root Touch-up':
      return womanBluntCutImage;
    default:
      return userProfileImage;
  }
};

const SubServiceCard = ({ subService, onOptionsPress }) => {
  // Defensive checks for subService properties before using them
  const serviceName = subService?.subServiceName || 'N/A';
  const serviceTime = subService?.time || 'N/A';
  const servicePrice = subService?.price != null ? String(subService.price) : 'N/A'; // Explicitly convert to string, handle null/undefined

  const imageSource = subService?.image ? { uri: subService.image } : getSubServiceImage(serviceName);

  return (
    <View style={styles.cardContainer}>
      <Image source={imageSource} style={styles.cardImage} />
      <View style={styles.cardInfo}>
        <Text style={styles.cardTitle} numberOfLines={1} ellipsizeMode="tail">
          {serviceName}
        </Text>
        <Text style={styles.cardDescription} numberOfLines={1} ellipsizeMode="tail">
          {serviceTime}
        </Text>
        <Text style={styles.cardPrice}>
          {`$${servicePrice}`}
        </Text>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity onPress={() => onOptionsPress('edit', subService)} style={styles.iconButton}>
          <Ionicons name="create-outline" size={normalize(30)} color="#FFD700" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onOptionsPress('delete', subService)} style={styles.iconButton}>
          <Ionicons name="trash-outline" size={normalize(30)} color="#FFD700" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const SubServicesScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const service = route.params?.service || {};

  const { userName, isLoading } = useUser();

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedSubService, setSelectedSubService] = useState(null);

  const [subServices, setSubServices] = useState([]);

  useEffect(() => {
    if (service && Array.isArray(service.subServices)) {
      setSubServices(service.subServices);
    } else {
      setSubServices([]);
    }
  }, [service]);

  const handleOptionSelect = (option, subService) => {
    setSelectedSubService(subService);

    if (option === 'edit') {
      setIsEditing(true);
      setAddModalVisible(true);
    } else if (option === 'delete') {
      Alert.alert(
        'Confirm Deletion',
        `Are you sure you want to delete "${subService?.subServiceName || 'this sub-service'}"?`, // Defensive check here too
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => console.log('Delete cancelled'),
          },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => handleDeleteSubService(subService.id || subService._id),
          },
        ],
        { cancelable: true }
      );
    }
  };

  const handleAddSubService = (newSubServiceData) => {
    setSubServices((prevSubServices) => [...prevSubServices, { id: Date.now().toString(), ...newSubServiceData }]);
    setAddModalVisible(false);
    setIsEditing(false);
    setSelectedSubService(null);
  };

  const handleUpdateSubService = (updatedSubServiceData) => {
    setSubServices((prevSubServices) =>
      prevSubServices.map((sub) =>
        (sub.id === updatedSubServiceData.id || sub._id === updatedSubServiceData._id)
          ? updatedSubServiceData
          : sub
      )
    );
    setAddModalVisible(false);
    setIsEditing(false);
    setSelectedSubService(null);
  };

  const handleDeleteSubService = (subServiceId) => {
    setSubServices((prevSubServices) =>
      prevSubServices.filter((sub) => (sub.id || sub._id) !== subServiceId)
    );
    console.log(`Sub-service with ID ${subServiceId} deleted.`);
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading user data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Sidebar Component: If the error persists, the issue might be here. */}
      {/* Ensure Sidebar's content is correctly wrapped in Text components internally */}
      <Sidebar navigation={navigation} userName={userName} activeTab="Services" />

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

        <View style={styles.subServicesListHeader}>
          <Text style={styles.subServicesScreenTitle}>Sub Services</Text>
          <TouchableOpacity
            style={styles.addNewSubServicesButton}
            onPress={() => {
              setIsEditing(false);
              setSelectedSubService(null);
              setAddModalVisible(true);
            }}
          >
            <Text style={styles.addNewSubServicesButtonText}>Add New Sub Service</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.subServicesGridContainer}>
          <View style={styles.subServicesGrid}>
            {subServices && subServices.length > 0 ? (
              subServices.map((subService, index) => (
                <View
                  key={subService.id || subService._id || index}
                  style={styles.cardWrapper}
                >
                  <SubServiceCard
                    subService={subService}
                    onOptionsPress={handleOptionSelect}
                  />
                </View>
              ))
            ) : (
              <Text style={styles.noSubServicesText}>No sub-services available for this product.</Text>
            )}
          </View>
        </ScrollView>

        <AddSubServiceModal
          visible={addModalVisible}
          onClose={() => {
            setAddModalVisible(false);
            setIsEditing(false);
            setSelectedSubService(null);
          }}
          onAddSubService={handleAddSubService}
          onUpdateSubService={handleUpdateSubService}
          initialSubServiceData={isEditing ? selectedSubService : null}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2A2D32',
  },
  loadingText: {
    color: '#fff',
    fontSize: normalize(20),
  },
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
  subServicesListHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: normalize(35),
    paddingRight: normalize(35),
  },
  subServicesScreenTitle: {
    fontSize: normalize(39),
    fontWeight: 'bold',
    color: '#fff',
  },
  addNewSubServicesButton: {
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
  addNewSubServicesButtonText: {
    color: '#fff',
    fontSize: normalize(26),
    fontWeight: '600',
  },
  subServicesGridContainer: {
    paddingBottom: normalize(60),
  },
  subServicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: normalize(10),
    paddingVertical: normalize(30),
    gap: normalize(25),
  },
  cardWrapper: {
    width: '48%',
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
  noSubServicesText: {
    color: '#A9A9A9',
    fontSize: normalize(28),
    textAlign: 'center',
    marginTop: normalize(90),
    width: '100%',
  },
});

export default SubServicesScreen;