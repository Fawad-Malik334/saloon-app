// src/components/Sidebar.jsx (or .js) - This is where the change is required
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Image } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigationState } from '@react-navigation/native';

import AppLogo from '../assets/images/logo.png';

const { width, height } = Dimensions.get('window');

const sidebarItems = [
    { name: 'Services', icon: 'room-service' },
    { name: 'Marketplace', icon: 'store' },
    { name: 'Deals', icon: 'tag-multiple' },
    { name: 'Attendance', icon: 'account-check' },
    { name: 'PendingApprovals', icon: 'clock-alert' },
    { name: 'Expense', icon: 'cash-multiple' },
    { name: 'AdvanceSalary', icon: 'cash-plus' },
    { name: 'AdvanceBooking', icon: 'calendar-check' },
    { name: 'Employees', icon: 'badge-account' },
    { name: 'Clients', icon: 'account-group' },
];

const Sidebar = ({ activeTab, onSelect, navigation }) => {
    const navigationState = useNavigationState(state => state);

    const onSelectRef = useRef(onSelect);
    useEffect(() => {
        onSelectRef.current = onSelect;
    }, [onSelect]);

    const timeoutIdRef = useRef(null);

    useEffect(() => {
        return () => {
            if (timeoutIdRef.current) {
                clearTimeout(timeoutIdRef.current);
            }
        };
    }, []);

    const handleSidebarPress = useCallback((tabName) => {
        const currentRoute = navigationState.routes[navigationState.index];
        
        // --- THIS IS THE KEY CHANGE ---
        // Check if the current route is either 'SubServices' OR 'SubMarketplace'
        const isCurrentlyOnSubScreen = currentRoute.name === 'SubServices' || currentRoute.name === 'SubMarketplace';

        if (isCurrentlyOnSubScreen) { // Use the new variable here
            navigation.goBack();
            timeoutIdRef.current = setTimeout(() => {
                if (onSelectRef.current) {
                    onSelectRef.current(tabName);
                }
                timeoutIdRef.current = null;
            }, 50);
        } else {
            onSelect(tabName);
        }
    }, [navigation, navigationState]);

    return (
        <View style={styles.sidebar}>
            {/* Logo Section */}
            <View style={styles.logoContainer}>
                <Image
                    source={AppLogo}
                    style={styles.logo}
                    resizeMode="contain"
                />
            </View>

            {/* Navigation Tabs */}
            <View style={styles.tabsContainer}>
                {sidebarItems.map(item => (
                    <TouchableOpacity
                        key={item.name}
                        onPress={() => handleSidebarPress(item.name)}
                        style={[
                            styles.tab,
                            activeTab === item.name && styles.activeTab,
                        ]}
                    >
                        <MaterialCommunityIcons
                            name={item.icon}
                            size={width * 0.04}
                            color={activeTab === item.name ? '#fff' : '#A9A9A9'}
                            style={styles.tabIcon}
                        />
                        <Text
                            style={[
                                styles.tabText,
                                activeTab === item.name && styles.tabTextActive,
                            ]}
                        >
                            {item.name}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    sidebar: {
        width: width * 0.25,
        maxWidth: 270,
        backgroundColor: '#2A2D32',
        paddingVertical: height * 0.04,
        borderRightWidth: 1,
        borderRightColor: '#2A2D32',
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: height * 0.03,
    },
    logo: {
        width: width * 0.2,
        height: width * 0.2,
        borderRadius: (width * 0.1) / 2,
        marginBottom: height * 0.0001,
    },
    logoText: {
        color: '#A99226',
        fontSize: width * 0.025,
        fontWeight: 'bold',
        fontFamily: 'Poppins-Bold',
    },
    userInfo: {
        paddingVertical: height * 0.02,
        borderBottomWidth: 1,
        borderBottomColor: '#2A2D32',
        marginBottom: height * 0.03,
        alignItems: 'center',
    },
    tabsContainer: {
    },
    tab: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: height * 0.015,
        paddingHorizontal: width * 0.02,
        borderRadius: 2,
        marginBottom: height * 0.001,
    },
    activeTab: {
        backgroundColor: '#A99226',
    },
    tabIcon: {
        marginRight: width * 0.02,
    },
    tabText: {
        color: '#A9A9A9',
        fontSize: width * 0.018,
        fontWeight: '500',
    },
    tabTextActive: {
        color: '#fff',
        fontWeight: 'bold',
    },
});

export default Sidebar;