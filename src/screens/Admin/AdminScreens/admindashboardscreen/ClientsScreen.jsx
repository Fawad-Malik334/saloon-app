import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    Dimensions,
    Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useUser } from '../../../../context/UserContext';
import moment from 'moment';

// Import the modal components
import AddClientModal from './modals/AddClientModal';
import ViewClientModal from './modals/ViewClientModal';
import DeleteClientModal from './modals/DeleteClientModal';


const { width, height } = Dimensions.get('window');

const userProfileImagePlaceholder = require('../../../../assets/images/foundation.jpeg');

const initialClientsData = [
    {
        id: 'CLI001',
        name: 'Ali Ahmed',
        phoneNumber: '03XX-XXXXXXX',
        comingDate: 'June 25, 2025',
    },
    {
        id: 'CLI002',
        name: 'Sara Khan',
        phoneNumber: '03XX-XXXXXXX',
        comingDate: 'June 25, 2025',
    },
    {
        id: 'CLI003',
        name: 'Zainab Abbas',
        phoneNumber: '03XX-XXXXXXX',
        comingDate: 'June 26, 2025',
    },
    {
        id: 'CLI004',
        name: 'Ahmed Raza',
        phoneNumber: '03XX-XXXXXXX',
        comingDate: 'June 26, 2025',
    },
    {
        id: 'CLI005',
        name: 'Fatima Zahra',
        phoneNumber: '03XX-XXXXXXX',
        comingDate: 'June 27, 2025',
    },
    {
        id: 'CLI006',
        name: 'Usman Ghani',
        phoneNumber: '03XX-XXXXXXX',
        comingDate: 'June 27, 2025',
    },
    {
        id: 'CLI007',
        name: 'Aisha Bibi',
        phoneNumber: '03XX-XXXXXXX',
        comingDate: 'June 28, 2025',
    },
    {
        id: 'CLI008',
        name: 'Bilal Khan',
        phoneNumber: '03XX-XXXXXXX',
        comingDate: 'July 24, 2025',
    },
    {
        id: 'CLI009',
        name: 'Maria Jan',
        phoneNumber: '03XX-XXXXXXX',
        comingDate: 'July 25, 2025',
    },
];

const ClientsScreen = () => {
    const { userName, salonName } = useUser();
    const [searchText, setSearchText] = useState('');
    const [clientsData, setClientsData] = useState(initialClientsData);

    const [showDatePicker, setShowDatePicker] = useState(false);
    const [selectedFilterDate, setSelectedFilterDate] = useState(null);

    const [isAddClientModalVisible, setIsAddClientModalVisible] = useState(false);
    const [isViewClientModalVisible, setIsViewClientModalVisible] = useState(false);
    const [isDeleteClientModalVisible, setIsDeleteClientModalVisible] = useState(false);
    const [selectedClient, setSelectedClient] = useState(null);

    // Function to generate the next sequential Client ID
    const generateNextClientId = () => {
        let maxIdNumber = 0;
        clientsData.forEach(client => {
            const match = client.id.match(/^CLI(\d+)$/); // Extracts the number part
            if (match && match[1]) {
                const idNumber = parseInt(match[1], 10);
                if (!isNaN(idNumber) && idNumber > maxIdNumber) {
                    maxIdNumber = idNumber;
                }
            }
        });

        const nextIdNumber = maxIdNumber + 1;
        const nextFormattedId = `CLI${String(nextIdNumber).padStart(3, '0')}`;
        return nextFormattedId;
    };

    const filteredClients = useMemo(() => {
        let currentData = [...clientsData];

        if (searchText) {
            currentData = currentData.filter(client =>
                client.name.toLowerCase().includes(searchText.toLowerCase()) ||
                client.id.toLowerCase().includes(searchText.toLowerCase()) ||
                client.phoneNumber.toLowerCase().includes(searchText.toLowerCase())
            );
        }

        if (selectedFilterDate) {
            const formattedSelectedDate = moment(selectedFilterDate).format('MMMM DD, YYYY');
            currentData = currentData.filter(client => {
                const clientComingDateFormatted = moment(client.comingDate, 'MMMM DD, YYYY').format('MMMM DD, YYYY');
                return clientComingDateFormatted === formattedSelectedDate;
            });
        }
        return currentData;
    }, [clientsData, searchText, selectedFilterDate]);

    const handleOpenAddClientModal = () => {
        setIsAddClientModalVisible(true);
    };

    const handleCloseAddClientModal = () => {
        setIsAddClientModalVisible(false);
    };

    // Modified handleSaveNewClient to generate ID
    const handleSaveNewClient = (clientDataFromModal) => {
        const newClientId = generateNextClientId(); // Generate the sequential ID here
        
        const newClient = {
            id: newClientId, // Use the generated ID
            name: clientDataFromModal.name,
            phoneNumber: clientDataFromModal.phoneNumber,
            comingDate: clientDataFromModal.comingDate || moment().format('MMMM DD, YYYY'), // Default to current date if not set
        };

        setClientsData(prevData => [...prevData, newClient]);
        alert('Client added successfully!');
        handleCloseAddClientModal();
    };

    const handleOpenViewClientModal = (client) => {
        setSelectedClient(client);
        setIsViewClientModalVisible(true);
    };

    const handleCloseViewClientModal = () => {
        setIsViewClientModalVisible(false);
        setSelectedClient(null);
    };

    const handleOpenDeleteClientModal = (client) => {
        setSelectedClient(client);
        setIsDeleteClientModalVisible(true);
    };

    const handleCloseDeleteClientModal = () => {
        setIsDeleteClientModalVisible(false);
        setSelectedClient(null);
    };

    const handleDeleteClientConfirm = () => {
        if (selectedClient) {
            setClientsData(prevData => prevData.filter(client => client.id !== selectedClient.id));
            alert(`Client ${selectedClient.name} deleted.`);
        }
        handleCloseDeleteClientModal();
    };

    const onDateChange = (event, date) => {
        setShowDatePicker(Platform.OS === 'ios');

        if (date) {
            setSelectedFilterDate(date);
        } else {
            setSelectedFilterDate(null);
        }
    };

    const handleOpenDatePicker = () => {
        setShowDatePicker(true);
    };

    const handleClearDateFilter = () => {
        setSelectedFilterDate(null);
    };

    const renderClientItem = ({ item, index }) => (
        <View
            style={[
                styles.row,
                { backgroundColor: index % 2 === 0 ? '#2E2E2E' : '#1F1F1F' },
            ]}
        >
            <Text style={styles.clientIdCell}>{item.id}</Text>
            <Text style={styles.clientNameCell}>{item.name}</Text>
            <Text style={styles.clientPhoneCell}>{item.phoneNumber}</Text>
            <Text style={styles.clientComingDateCell}>{item.comingDate}</Text>
            <View style={styles.clientActionCell}>
                <TouchableOpacity onPress={() => handleOpenViewClientModal(item)} style={styles.actionButton}>
                    <Ionicons name="eye-outline" size={width * 0.018} color="#A9A9A9" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleOpenDeleteClientModal(item)} style={styles.actionButton}>
                    <Ionicons name="trash-outline" size={width * 0.018} color="#ff5555" />
                </TouchableOpacity>
            </View>
        </View>
    );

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
              <Ionicons
                name="search"
                size={width * 0.027}
                color="#A9A9A9"
                style={styles.searchIcon}
              />
            </View>
          </View>

          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.notificationButton}>
              <MaterialCommunityIcons
                name="bell-outline"
                size={width * 0.041}
                color="#fff"
              />
            </TouchableOpacity>
            <TouchableOpacity style={styles.notificationButton}>
              <MaterialCommunityIcons
                name="alarm"
                size={width * 0.041}
                color="#fff"
              />
            </TouchableOpacity>
            <Image
              source={userProfileImagePlaceholder}
              style={styles.profileImage}
              resizeMode="cover"
            />
          </View>
        </View>

        <View style={styles.contentArea}>
          <Text style={styles.screenTitle}>Clients</Text>

          <View style={styles.actionButtonsContainer}>
            <TouchableOpacity
              style={styles.datePickerButton}
              onPress={handleOpenDatePicker}
            >
              <Ionicons
                name="calendar-outline"
                size={width * 0.02}
                color="#fff"
                style={{ marginRight: 8 }}
              />
              <Text style={styles.datePickerButtonText}>
                {selectedFilterDate
                  ? moment(selectedFilterDate).format('MMM DD, YYYY')
                  : 'Select Date'}
              </Text>
              {selectedFilterDate && (
                <TouchableOpacity
                  onPress={handleClearDateFilter}
                  style={{ marginLeft: 5 }}
                >
                  <Ionicons
                    name="close-circle"
                    size={width * 0.018}
                    color="#fff"
                  />
                </TouchableOpacity>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.addClientButton}
              onPress={handleOpenAddClientModal}
            >
              <Ionicons
                name="add-circle-outline"
                size={width * 0.02}
                color="#fff"
                style={{ marginRight: 8 }}
              />
              <Text style={styles.addClientButtonText}>
                Add Direct New Client
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.tableContainer}>
            <View style={styles.tableHeader}>
              <Text style={styles.clientIdHeader}>Client ID</Text>
              <Text style={styles.clientNameHeader}>Name</Text>
              <Text style={styles.clientPhoneHeader}>Phone Number</Text>
              <Text style={styles.clientComingDateHeader}>Coming Date</Text>
              <Text style={styles.clientActionHeader}>Action</Text>
            </View>

            <FlatList
              data={filteredClients}
              renderItem={renderClientItem}
              keyExtractor={item => item.id}
              style={styles.table}
              ListEmptyComponent={() => (
                <View style={styles.noDataContainer}>
                  <Text style={styles.noDataText}>No clients found.</Text>
                </View>
              )}
            />
          </View>
        </View>

        {showDatePicker && (
          <DateTimePicker
            testID="dateTimePicker"
            value={selectedFilterDate || new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onDateChange}
          />
        )}

        <AddClientModal
          isVisible={isAddClientModalVisible}
          onClose={handleCloseAddClientModal}
          onSave={handleSaveNewClient}
        />

        <ViewClientModal
          isVisible={isViewClientModalVisible}
          onClose={handleCloseViewClientModal}
          clientDetails={selectedClient}
        />

        <DeleteClientModal
          isVisible={isDeleteClientModalVisible}
          onClose={handleCloseDeleteClientModal}
          onDeleteConfirm={handleDeleteClientConfirm}
          clientDetails={selectedClient}
        />
      </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#111',
        paddingHorizontal: width * 0.02,
        paddingTop: height * 0.03,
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
    contentArea: {
        flex: 1,
        paddingHorizontal: width * 0.005,
        
    },
    screenTitle: {
        color: '#fff',
        fontSize: width * 0.029,
        fontWeight: '600',
    },
    actionButtonsContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
        marginTop:height*-0.02,
        marginBottom: height * 0.02,
         borderBottomWidth: 1,
        borderBottomColor: '#3C3C3C',
        paddingBottom: height*0.03,
    },
    addClientButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#A98C27',
        paddingVertical: height * 0.012,
        paddingHorizontal: width * 0.025,
        borderRadius: 8,
        marginLeft: width * 0.01,
    },
    addClientButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: width * 0.014,
    },
    datePickerButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2A2D32',
        paddingVertical: height * 0.012,
        paddingHorizontal: width * 0.025,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#4A4A4A',
    },
    datePickerButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: width * 0.014,
    },
    tableContainer: {
        flex: 1,
        backgroundColor: '#1F1F1F',
        borderRadius: 8,
        overflow: 'hidden',
    },
    tableHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: height * 0.015,
        backgroundColor: '#2B2B2B',
        paddingHorizontal: width * 0.01,
        borderBottomWidth: 1,
        borderBottomColor: '#3C3C3C',
    },
    clientIdHeader: {
        flex: 1,
        color: '#fff',
        fontWeight: '600',
        fontSize: width * 0.014,
        textAlign: 'left',
    },
    clientNameHeader: {
        flex: 1.5,
        color: '#fff',
        fontWeight: '600',
        fontSize: width * 0.014,
        textAlign: 'left',
    },
    clientPhoneHeader: {
        flex: 1.5,
        color: '#fff',
        fontWeight: '600',
        fontSize: width * 0.014,
        textAlign: 'left',
    },
    clientComingDateHeader: {
        flex: 1.2,
        color: '#fff',
        fontWeight: '600',
        fontSize: width * 0.014,
        textAlign: 'left',
    },
    clientActionHeader: {
        flex: 0.8,
        color: '#fff',
        fontWeight: '600',
        fontSize: width * 0.014,
        textAlign: 'center',
    },
    row: {
        flexDirection: 'row',
        paddingVertical: height * 0.015,
        paddingHorizontal: width * 0.01,
        alignItems: 'center',
    },
    clientIdCell: {
        flex: 1,
        color: '#fff',
        fontSize: width * 0.013,
        textAlign: 'left',
    },
    clientNameCell: {
        flex: 1.5,
        color: '#fff',
        fontSize: width * 0.013,
        textAlign: 'left',
    },
    clientPhoneCell: {
        flex: 1.5,
        color: '#fff',
        fontSize: width * 0.013,
        textAlign: 'left',
    },
    clientComingDateCell: {
        flex: 1.2,
        color: '#fff',
        fontSize: width * 0.013,
        textAlign: 'left',
    },
    clientActionCell: {
        flex: 0.8,
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    actionButton: {
        padding: width * 0.005,
    },
    table: {
        flex: 1,
    },
    noDataContainer: {
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    noDataText: {
        color: '#A9A9A9',
        fontSize: width * 0.02,
    },
});

export default ClientsScreen;