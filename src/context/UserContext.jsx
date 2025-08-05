// src/context/UserContext.js
import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
    const [userName, setUserName] = useState(null);
    const [userEmail, setUserEmail] = useState(null);
    // isAuthenticated should be false by default on app launch to force login
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // loadUserData now only checks for initial registration, NOT authentication status
    const loadUserData = useCallback(async () => {
        try {
            const storedName = await AsyncStorage.getItem('adminFullName');
            const storedEmail = await AsyncStorage.getItem('adminEmail');

            // Set user details if they exist (for display later), but don't authenticate yet
            if (storedName && storedEmail) {
                setUserName(storedName);
                setUserEmail(storedEmail);
                // DO NOT set setIsAuthenticated(true) here.
                // Authentication will only happen via loginUser.
            } else {
                setUserName(null);
                setUserEmail(null);
            }
        } catch (error) {
            console.error('Failed to load initial user data from AsyncStorage:', error);
        } finally {
            setIsLoading(false); // Data loading complete
        }
    }, []);

    const loginUser = useCallback(async (name, email, passwordProvided) => {
        try {
            const storedName = await AsyncStorage.getItem('adminFullName');
            const storedEmail = await AsyncStorage.getItem('adminEmail');
            const storedPassword = await AsyncStorage.getItem('adminPassword');

            if (storedEmail && storedPassword) {
                // This is a login attempt for an already registered admin
                if (storedEmail === email && storedPassword === passwordProvided) {
                    setUserName(storedName); // Use the stored name
                    setUserEmail(storedEmail);
                    setIsAuthenticated(true); // <-- ONLY SET AUTHENTICATED HERE ON SUCCESSFUL LOGIN
                    return true;
                } else {
                    throw new Error('Invalid email or password.');
                }
            } else {
                // This is the first registration
                // We're handling this in AdminRegisterScreen, and this part might be
                // called via `loginUser` during first-time registration.
                await AsyncStorage.setItem('adminFullName', name);
                await AsyncStorage.setItem('adminEmail', email);
                await AsyncStorage.setItem('adminPassword', passwordProvided);
                setUserName(name);
                setUserEmail(email);
                setIsAuthenticated(true); // <-- Set authenticated after successful first registration
                return true;
            }
        } catch (error) {
            console.error('Failed to login/register user:', error);
            setIsAuthenticated(false); // Ensure false on failure
            throw error;
        }
    }, []);

    const logoutUser = useCallback(async () => {
        try {
            await AsyncStorage.removeItem('adminFullName');
            await AsyncStorage.removeItem('adminEmail');
            await AsyncStorage.removeItem('adminPassword');
            setUserName(null);
            setUserEmail(null);
            setIsAuthenticated(false);
        } catch (error) {
            console.error('Failed to remove user data from AsyncStorage:', error);
        }
    }, []);

    // This function checks if an admin has EVER been registered
    const checkInitialRegistration = useCallback(async () => {
        try {
            const storedName = await AsyncStorage.getItem('adminFullName');
            const storedEmail = await AsyncStorage.getItem('adminEmail');
            return !!(storedName && storedEmail); // Returns true if admin data exists, false otherwise
        } catch (error) {
            console.error('Error checking initial registration:', error);
            return false;
        }
    }, []);

    useEffect(() => {
        loadUserData();
    }, [loadUserData]);

    return (
        <UserContext.Provider value={{
            userName,
            userEmail,
            isAuthenticated,
            isLoading,
            loginUser,
            logoutUser,
            checkInitialRegistration
        }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
};