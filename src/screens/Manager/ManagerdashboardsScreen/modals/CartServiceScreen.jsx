import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Image,
  TextInput,
  ScrollView,
  PixelRatio,
  Alert, // Import Alert for user feedback
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useUser } from '../../../../context/UserContext';
import Sidebar from '../../../../components/ManagerSidebar';
import { useNavigation, useRoute } from '@react-navigation/native';
import userProfileImage from '../../../../assets/images/cut.jpeg';
import cutTwo from '../../../../assets/images/color.jpeg';

// Import all modal components
import CheckoutModal from './CheckoutModal';
import AddCustomServiceModal from './AddCustomServiceModal';
import PrintBillModal from './PrintBillModal';

// Dimensions and Scaling for Tablet
const { width } = Dimensions.get('window');
const scale = width / 1280;
const normalize = (size) => Math.round(PixelRatio.roundToNearestPixel(size * scale));

const CartServiceScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { userName, isLoading } = useUser();

  // State to control modal visibility
  const [checkoutModalVisible, setCheckoutModalVisible] = useState(false);
  const [customServiceModalVisible, setCustomServiceModalVisible] = useState(false);
  const [printBillModalVisible, setPrintBillModalVisible] = useState(false);

  // New state to hold the bill data object
  const [billData, setBillData] = useState(null);

  // State to hold form input values
  const [discount, setDiscount] = useState('');
  const [clientName, setClientName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [notes, setNotes] = useState('');

  // Hardcoded service data to pass to the modal
  const services = [
    { id: '1', name: 'Woman Blunt Cut', service: 'Haircut', duration: '1 Hour', price: 240, image: userProfileImage },
    { id: '2', name: 'Bob Lob Cut', service: 'Haircut', duration: '2 Hour', price: 240, image: cutTwo },
  ];

  // Calculate subtotal and total
  const subtotal = services.reduce((sum, service) => sum + service.price, 0);
  const discountAmount = parseFloat(discount) || 0;
  const totalPrice = subtotal - discountAmount;

  // Function to handle the transition to the print bill modal
  const handleOpenPrintBill = () => {
    // 1. Create the billData object using all the state variables
    const newBillData = {
      clientName: clientName,
      phoneNumber: phoneNumber,
      notes: notes,
      services: services,
      subtotal: subtotal,
      discount: discountAmount,
      totalPrice: totalPrice,
    };

    // 2. Set the billData state
    setBillData(newBillData);

    // 3. Close the CheckoutModal and open the PrintBillModal
    setCheckoutModalVisible(false);
    setPrintBillModalVisible(true);
  };

  // Handle checkout button press with validation
  const handleCheckout = () => {
    if (clientName.trim() === '' || phoneNumber.trim() === '') {
      Alert.alert('Incomplete Information', 'Please fill in the client name and phone number before checking out.');
      return;
    }
    setCheckoutModalVisible(true);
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
      {/* Sidebar is a separate component and remains fixed */}
      <Sidebar
        navigation={navigation}
        userName={userName}
        activeTab="Services"
      />
      <View style={styles.mainContent}>
        {/* Header Section */}
        <View style={styles.header}>
          <View style={styles.userInfoContainer}>
            <Text style={styles.greeting}>Hello 👋</Text>
            <Text style={styles.userName}>{userName || 'Guest'}</Text>
          </View>
          <View style={styles.searchBarContainer}>
            <Ionicons
              name="search"
              size={normalize(20)}
              color="#A9A9A9"
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search anything"
              placeholderTextColor="#A9A9A9"
            />
          </View>
          <TouchableOpacity style={styles.notificationButton}>
            <Ionicons
              name="notifications-outline"
              size={normalize(24)}
              color="#fff"
            />
          </TouchableOpacity>
          <Image
            source={userProfileImage}
            style={styles.profileImage}
            resizeMode="cover"
          />
        </View>

        {/* Main Cart Content with ScrollView */}
        <ScrollView style={styles.contentArea}>
          {/* Profile Cards Row */}
          <View style={styles.profileCardsRow}>
            {services.map((service) => (
              <View key={service.id} style={styles.profileCard}>
                <View style={styles.profileImageWrapper}>
                  <Image
                    source={service.image}
                    style={styles.profileCardImage}
                  />
                  <View style={styles.onlineIndicator} />
                </View>
                <View style={styles.profileTextWrapper}>
                  <Text style={styles.profileName}>{service.name}</Text>
                  <Text style={styles.profileService}>{service.service}</Text>
                </View>
                <View style={styles.cardPriceContainer}>
                  <Text style={styles.cardDescription}>{service.duration}</Text>
                  <Text style={styles.cardPrice}>${service.price}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Input Fields Section */}
          <View style={styles.inputSection}>
            <View style={styles.inputRow}>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Discount</Text>
                <TextInput
                  style={styles.inputField}
                  placeholder="Add Discount"
                  placeholderTextColor="#666"
                  keyboardType="numeric"
                  value={discount}
                  onChangeText={setDiscount}
                />
              </View>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Name</Text>
                <TextInput
                  style={styles.inputField}
                  placeholder="Add Client Name"
                  placeholderTextColor="#666"
                  value={clientName}
                  onChangeText={setClientName}
                />
              </View>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Phone Number</Text>
                <TextInput
                  style={styles.inputField}
                  placeholder="Add"
                  placeholderTextColor="#666"
                  keyboardType="phone-pad"
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                />
              </View>
            </View>
            <View style={styles.notesContainer}>
              <Text style={styles.inputLabel}>Notes</Text>
              <TextInput
                style={[styles.inputField, styles.notesInput]}
                placeholder="Type your notes here"
                placeholderTextColor="#666"
                multiline={true}
                numberOfLines={4}
                value={notes}
                onChangeText={setNotes}
              />
            </View>
          </View>

          <TouchableOpacity
            style={styles.addCustomServiceButton}
            onPress={() => setCustomServiceModalVisible(true)}
          >
            <Text style={styles.addCustomServiceButtonText}>
              + Add Custom Service
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Checkout Footer Section */}
        <View style={styles.checkoutFooter}>
          <View style={styles.totalInfo}>
            <Text style={styles.totalLabel}>Total ({services.length} Services)</Text>
            <Text style={styles.totalPrice}>${totalPrice.toFixed(2)}</Text>
          </View>
          <TouchableOpacity
            style={styles.checkoutButton}
            onPress={handleCheckout}
          >
            <Text style={styles.checkoutButtonText}>Checkout</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Modals */}
      <CheckoutModal
        isVisible={checkoutModalVisible}
        onClose={() => setCheckoutModalVisible(false)}
        subtotal={subtotal}
        discount={discountAmount}
        servicesCount={services.length}
        onConfirmOrder={handleOpenPrintBill}
      />

      <AddCustomServiceModal
        isVisible={customServiceModalVisible}
        onClose={() => setCustomServiceModalVisible(false)}
        // onSaveCustomService={...} - You'll need to define this function if you want to save services
      />

      {/* Pass the new billData state to the PrintBillModal */}
      <PrintBillModal
        isVisible={printBillModalVisible}
        onClose={() => setPrintBillModalVisible(false)}
        billData={billData}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#161719',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#161719',
  },
  loadingText: {
    color: '#fff',
    fontSize: normalize(20),
  },
  mainContent: {
    flex: 1,
    paddingTop: normalize(30),
    paddingHorizontal: normalize(40),
    backgroundColor: '#161719',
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
    paddingHorizontal: normalize(50),
    flex: 0.5,
    height: normalize(100),
    marginBottom: normalize(60)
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
  contentArea: {
    flex: 1,
  },
  profileCardsRow: {
    flexDirection: 'row',
    marginBottom: normalize(40),
    gap: normalize(15),
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A2D32',
    borderRadius: normalize(10),
    padding: normalize(25),
    flex: 1,
    justifyContent: 'space-between',
  },
  profileImageWrapper: {
    position: 'relative',
    marginRight: normalize(15),
  },
  profileCardImage: {
    width: normalize(100),
    height: normalize(100),
    borderRadius: normalize(100),
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: normalize(10),
    height: normalize(10),
    borderRadius: normalize(5),
    backgroundColor: '#34C759',
    borderWidth: normalize(2),
    borderColor: '#2A2D32',
  },
  profileTextWrapper: {
    flex: 1,
    marginRight: normalize(10),
  },
  profileName: {
    fontSize: normalize(27),
    fontWeight: 'bold',
    color: '#fff',
  },
  profileService: {
    fontSize: normalize(19),
    color: '#888',
    marginTop: normalize(5),
  },
  cardPriceContainer: {
    alignItems: 'flex-end',
  },
  cardDescription: {
    color: '#ccc',
    fontSize: normalize(18),
  },
  cardPrice: {
    color: '#FFD700',
    fontSize: normalize(21),
    fontWeight: 'bold',
    marginTop: normalize(5),
  },
  inputSection: {
    backgroundColor: '#2A2D32',
    borderRadius: normalize(10),
    padding: normalize(20),
    marginBottom: normalize(20),
  },
  inputRow: {
    flexDirection: 'row',
    gap: normalize(15),
    marginBottom: normalize(50),
  },
  inputContainer: {
    flex: 1,
  },
  inputLabel: {
    fontSize: normalize(33),
    color: '#faf9f6ff',
    marginBottom: normalize(16),
  },
  inputField: {
    backgroundColor: '#424449ff',
    borderRadius: normalize(8),
    paddingHorizontal: normalize(19),
    paddingVertical: normalize(10),
    height: normalize(75),
    color: '#fff',
    fontSize: normalize(28),
  },
  notesContainer: {
    marginBottom: normalize(50),
  },
  notesInput: {
    height: normalize(500),
    fontSize: normalize(35),
    textAlignVertical: 'top',
  },
  addCustomServiceButton: {
    backgroundColor: '#2A2D32',
    borderRadius: normalize(10),
    borderWidth: 1,
    borderColor: '#444',
    padding: normalize(15),
    alignItems: 'center',
    marginBottom: normalize(20),
  },
  addCustomServiceButtonText: {
    fontSize: normalize(24),
    paddingVertical: normalize(10),
    color: '#faf9f6ff',
    fontWeight: 'bold',
  },
  checkoutFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#2A2D32',
    borderRadius: normalize(10),
    paddingHorizontal: normalize(20),
    paddingVertical: normalize(15),
    marginTop: 'auto',
  },
  totalInfo: {
    flexDirection: 'column',
  },
  totalLabel: {
    fontSize: normalize(19),
    color: '#888',
  },
  totalPrice: {
    fontSize: normalize(24),
    fontWeight: 'bold',
    color: '#FFD700',
    marginTop: normalize(5),
  },
  checkoutButton: {
    backgroundColor: '#fce14bff',
    paddingHorizontal: normalize(290),
    paddingVertical: normalize(25),
    borderRadius: normalize(18),
  },
  checkoutButtonText: {
    fontSize: normalize(25),
    fontWeight: 'bold',
    color: '#161719',
  },
});

export default CartServiceScreen;