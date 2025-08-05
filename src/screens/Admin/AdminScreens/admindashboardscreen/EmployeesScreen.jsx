// src/screens/admin/EmployeesScreen.jsx
import React, { useState, useMemo, useCallback } from 'react';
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
    Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useFocusEffect, useNavigation } from '@react-navigation/native'; // Removed useRoute as it's not used
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useUser } from '../../../../context/UserContext';
import moment from 'moment';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Import the separate modal components
import AddEmployeeModal from './modals/AddEmployeeModal';

const { width, height } = Dimensions.get('window');

const userProfileImagePlaceholder = require('../../../../assets/images/foundation.jpeg');

// Initial dummy data for demonstration.
const initialEmployeesData = [
    {
        id: 'EMP001',
        name: 'Ali Ahmed',
        phoneNumber: '03XX-XXXXXXX',
        idCardNumber: '35202-XXXXXXX-X',
        salary: '75,000',
        joiningDate: 'June 18, 2025',
        faceImage: null,
    },
    {
        id: 'EMP002',
        name: 'Zainab Malik',
        phoneNumber: '03XX-XXXXXXX',
        idCardNumber: '35202-XXXXXXX-X',
        salary: '62,000',
        joiningDate: 'June 18, 2025',
        faceImage: null,
    },
    {
        id: 'EMP003',
        name: 'Ahmed Raza',
        phoneNumber: '03XX-XXXXXXX',
        idCardNumber: '35202-XXXXXXX-X',
        salary: '70,000',
        joiningDate: 'June 19, 2025',
        faceImage: null,
    },
    {
        id: 'EMP004',
        name: 'Fatima Zahra',
        phoneNumber: '03XX-XXXXXXX',
        idCardNumber: '35202-XXXXXXX-X',
        salary: '68,000',
        joiningDate: 'June 19, 2025',
        faceImage: null,
    },
    {
        id: 'EMP005',
        name: 'Usman Ghani',
        phoneNumber: '03XX-XXXXXXX',
        idCardNumber: '35202-XXXXXXX-X',
        salary: '80,000',
        joiningDate: 'June 20, 2025',
        faceImage: null,
    },
    {
        id: 'EMP006',
        name: 'Aisha Bibi',
        phoneNumber: '03XX-XXXXXXX',
        idCardNumber: '35202-XXXXXXX-X',
        salary: '65,000',
        joiningDate: moment().format('MMMM DD, YYYY'), // Set to current date for easy testing
        faceImage: null,
    },
    {
        id: 'EMP007',
        name: 'Kamran Khan',
        phoneNumber: '03XX-XXXXXXX',
        idCardNumber: '35202-XXXXXXX-X',
        salary: '70,000',
        joiningDate: moment().subtract(1, 'days').format('MMMM DD, YYYY'), // Yesterday
        faceImage: null,
    },
];

const EmployeesScreen = () => {
    const { userName, salonName } = useUser();
    const navigation = useNavigation();
    const [searchText, setSearchText] = useState('');
    // Initialize employeesData with initialEmployeesData.
    // It will be overwritten by AsyncStorage if data exists there.
    const [employeesData, setEmployeesData] = useState(initialEmployeesData);

    const [showDatePicker, setShowDatePicker] = useState(false);
    const [selectedFilterDate, setSelectedFilterDate] = useState(null);

    const [isAddEmployeeModalVisible, setIsAddEmployeeModalVisible] = useState(false);
    // These states are not used in the provided snippet's JSX but kept for context.
    const [isViewEmployeeModalVisible, setIsViewEmployeeModalVisible] = useState(false);
    const [isDeleteEmployeeModalVisible, setIsDeleteEmployeeModalVisible] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);

    // Filter employees based on search text and selected date
    const filteredEmployees = useMemo(() => {
        let currentData = [...employeesData];

        if (searchText) {
            currentData = currentData.filter(employee =>
                employee.name.toLowerCase().includes(searchText.toLowerCase()) ||
                employee.id.toLowerCase().includes(searchText.toLowerCase()) ||
                employee.phoneNumber.toLowerCase().includes(searchText.toLowerCase()) ||
                employee.idCardNumber.toLowerCase().includes(searchText.toLowerCase()) ||
                employee.salary.toLowerCase().includes(searchText.toLowerCase())
            );
        }

        if (selectedFilterDate) {
            const formattedSelectedDate = moment(selectedFilterDate).format('MMMM DD, YYYY');
            currentData = currentData.filter(employee => {
                // Ensure employee.joiningDate is also parsed consistently
                const employeeJoiningDateFormatted = moment(employee.joiningDate, 'MMMM DD, YYYY').format('MMMM DD, YYYY');
                return employeeJoiningDateFormatted === formattedSelectedDate;
            });
        }
        return currentData;
    }, [employeesData, searchText, selectedFilterDate]);

    // Effect to load employees from AsyncStorage when the screen focuses
    // and initialize with dummy data if AsyncStorage is empty.
    useFocusEffect(
        useCallback(() => {
            const loadEmployees = async () => {
                try {
                    const stored = await AsyncStorage.getItem('employees');
                    const parsed = stored ? JSON.parse(stored) : [];

                    // If AsyncStorage is empty, populate with initial dummy data.
                    // Otherwise, use the data from AsyncStorage.
                    if (parsed.length === 0) {
                        setEmployeesData(initialEmployeesData);
                        // Optionally save initial data to AsyncStorage for future runs
                        await AsyncStorage.setItem('employees', JSON.stringify(initialEmployeesData));
                    } else {
                        setEmployeesData(parsed);
                    }
                } catch (error) {
                    console.error("Failed to load employees from AsyncStorage:", error);
                    Alert.alert("Error", "Could not load employee data.");
                }
            };

            loadEmployees();
        }, []) // Empty dependency array means this runs once when the component mounts/focuses
    );

    // Handlers for Add Employee Modal
    const handleOpenAddEmployeeModal = () => {
        setIsAddEmployeeModalVisible(true);
    };

    const handleCloseAddEmployeeModal = () => {
        setIsAddEmployeeModalVisible(false);
        // When the AddEmployeeModal closes, re-load data to reflect any new additions.
        // This is important because AddEmployeeModal navigates away and then back.
        // The useFocusEffect will handle the reload automatically, so no need to explicitly call loadEmployees here.
    };

    // This function is passed to the AddEmployeeModal's onSave prop.
    // Given the current flow, AddEmployeeModal handles navigation to FaceRecognitionScreen
    // and FaceRecognitionScreen handles the actual saving to AsyncStorage and navigation back.
    // So, this function can be minimal or just log for debugging.
    const handleSaveEmployee = (employee) => {
        console.log("Employee data received from modal for saving (handled by FaceRecognitionScreen):", employee);
        // No direct update to employeesData here as FaceRecognitionScreen
        // is responsible for saving to AsyncStorage and the useFocusEffect
        // will reload when this screen comes back into focus.
    };

    // Date Picker Handlers
    const onDateChange = (event, date) => {
        // For Android, date picker hides automatically on selection.
        // For iOS, you might need to manually hide it when 'done' is pressed,
        // or it hides when a date is selected if `display='default'`.
        setShowDatePicker(false); // Always hide the picker after interaction

        if (event.type === 'set' && date) { // 'set' means a date was chosen, not dismissed
            setSelectedFilterDate(date);
        } else if (event.type === 'dismissed') {
            // User dismissed the picker without selecting, keep current filter or clear it
            // For now, we'll keep the existing selectedFilterDate.
            // If you want to clear on dismiss, uncomment: setSelectedFilterDate(null);
        }
    };

    const handleOpenDatePicker = () => {
        setShowDatePicker(true);
    };

    const handleClearDateFilter = () => {
        setSelectedFilterDate(null);
    };

    // Render function for each employee item in FlatList
    const renderEmployeeItem = ({ item, index }) => (
        <View
            style={[
                styles.row,
                { backgroundColor: index % 2 === 0 ? '#2E2E2E' : '#1F1F1F' },
            ]}
        >
            <Text style={styles.employeeIdCell}>{item.id}</Text>
            <Text style={styles.employeeNameCell}>{item.name}</Text>
            <Text style={styles.employeePhoneCell}>{item.phoneNumber}</Text>
            <Text style={styles.employeeIdCardCell}>{item.idCardNumber}</Text>
            <Text style={styles.employeeSalaryCell}>${item.salary}</Text>
            <Text style={styles.employeeJoiningDateCell}>{item.joiningDate}</Text>
            {/* You might add action buttons here for View/Edit/Delete later */}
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
          
            {/* Content Area */}
            <View style={styles.contentArea}>
                <Text style={styles.screenTitle}>Employees</Text>

                <View style={styles.actionButtonsContainer}>
                    {/* Date Picker Button */}
                    <TouchableOpacity style={styles.datePickerButton} onPress={handleOpenDatePicker}>
                        <Ionicons name="calendar-outline" size={width * 0.02} color="#fff" style={{ marginRight: 8 }} />
                        <Text style={styles.datePickerButtonText}>
                            {selectedFilterDate ? moment(selectedFilterDate).format('MMM DD, YYYY') : 'Select Date'}
                        </Text>
                        {selectedFilterDate && (
                            <TouchableOpacity onPress={handleClearDateFilter} style={{ marginLeft: 5 }}>
                                <Ionicons name="close-circle" size={width * 0.018} color="#fff" />
                            </TouchableOpacity>
                        )}
                    </TouchableOpacity>

                    {/* Add New Employee Button */}
                    <TouchableOpacity style={styles.addEmployeeButton} onPress={handleOpenAddEmployeeModal}>
                        <Ionicons name="add-circle-outline" size={width * 0.02} color="#fff" style={{ marginRight: 8 }} />
                        <Text style={styles.addEmployeeButtonText}>Add New Employee</Text>
                    </TouchableOpacity>
                </View>

                {/* Employees Table */}
                <View style={styles.tableContainer}>
                    <View style={styles.tableHeader}>
                        <Text style={styles.employeeIdHeader}>Employee ID</Text>
                        <Text style={styles.employeeNameHeader}>Name</Text>
                        <Text style={styles.employeePhoneHeader}>Phone Number</Text>
                        <Text style={styles.employeeIdCardHeader}>ID Card</Text>
                        <Text style={styles.employeeSalaryHeader}>Salary</Text>
                        <Text style={styles.employeeJoiningDateHeader}>Joining Date</Text>
                    </View>

                    <FlatList
                        data={filteredEmployees}
                        renderItem={renderEmployeeItem}
                        keyExtractor={(item) => item.id}
                        style={styles.table}
                        ListEmptyComponent={() => (
                            <View style={styles.noDataContainer}>
                                <Text style={styles.noDataText}>No employees found.</Text>
                            </View>
                        )}
                    />
                </View>
            </View>

            {/* DateTimePicker for native platforms */}
            {showDatePicker && (
                <DateTimePicker
                    testID="dateTimePicker"
                    value={selectedFilterDate || new Date()} // Use current date if no filter date is selected
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'} // 'default' is 'calendar' on Android
                    onChange={onDateChange}
                />
            )}

            {/* Add Employee Modal Component */}
            <AddEmployeeModal
                isVisible={isAddEmployeeModalVisible}
                onClose={handleCloseAddEmployeeModal}
                onSave={handleSaveEmployee}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
       backgroundColor: '#111',
        paddingHorizontal: width * 0.02,
         paddingTop: height * 0.02, // Added horizontal padding for overall content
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
        backgroundColor: '#161719',
        padding: width * 0.02, // Added padding to content area
        borderRadius: 10, // Added border radius
        
    },
    screenTitle: {
        // marginTop: '5', // This was a string, changed to number/dimension
        color: '#fff',
        fontSize: width * 0.029,
        fontWeight: '600',
        
    },
    actionButtonsContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
        marginBottom: height * 0.02, 
        marginTop: height*-0.03,// Adjusted margin
         borderBottomWidth: 1,
        borderBottomColor: '#3C3C3C',
        paddingBottom: height*0.03,
    },
    addEmployeeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#A98C27',
        paddingVertical: height * 0.012,
        paddingHorizontal: width * 0.025,
        borderRadius: 8,
        marginLeft: width * 0.01,
        
    },
    addEmployeeButtonText: {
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
        marginRight: width * 0.01, // Added margin right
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
        paddingVertical: height * 0.018, // Adjusted padding
        backgroundColor: '#2B2B2B',
        paddingHorizontal: width * 0.01,
        borderBottomWidth: 1,
        borderBottomColor: '#3C3C3C',
    },
    employeeIdHeader: {
        flex: 1,
        color: '#fff',
        fontWeight: '600',
        fontSize: width * 0.015,
        textAlign: 'left',
    },
    employeeNameHeader: {
        flex: 1.5,
        color: '#fff',
        fontWeight: '600',
        fontSize: width * 0.015,
        textAlign: 'left',
    },
    employeePhoneHeader: {
        flex: 1.2,
        color: '#fff',
        fontWeight: '600',
        fontSize: width * 0.015,
        textAlign: 'left', // Removed marginRight for consistency
    },
    employeeIdCardHeader: {
        flex: 1.8,
        color: '#fff',
        fontWeight: '600',
        fontSize: width * 0.015,
        textAlign: 'left',
    },
    employeeSalaryHeader: {
        flex: 1,
        color: '#fff',
        fontWeight: '600',
        fontSize: width * 0.014,
        textAlign: 'left',
    },
    employeeJoiningDateHeader: {
        flex: 1.5,
        color: '#fff',
        fontWeight: '600',
        fontSize: width * 0.014,
        textAlign: 'left',
    },
    row: {
        flexDirection: 'row',
        paddingVertical: height * 0.019, // Adjusted padding
        paddingHorizontal: width * 0.01,
        alignItems: 'center',
    },
    employeeIdCell: {
        flex: 1,
        color: '#fff',
        fontSize: width * 0.013,
        textAlign: 'left',
    },
    employeeNameCell: {
        flex: 1.5,
        color: '#fff',
        fontSize: width * 0.013,
        textAlign: 'left',
    },
    employeePhoneCell: {
        flex: 1.2,
        color: '#fff',
        fontSize: width * 0.015,
        marginRight:width*0.02,
      
    },
    employeeIdCardCell: {
        flex: 1.8,
        color: '#fff',
        fontSize: width * 0.013,
        textAlign: 'left',
    },
    employeeSalaryCell: {
        flex: 1,
        color: '#fff',
        fontSize: width * 0.013,
        textAlign: 'left',
    },
    employeeJoiningDateCell: {
        flex: 1.5,
        color: '#fff',
        fontSize: width * 0.013,
        textAlign: 'left',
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

export default EmployeesScreen;