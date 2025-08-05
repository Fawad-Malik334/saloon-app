// src/navigation/AppNavigator.js
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Core app screens
import SplashScreen from '../screens/Auth/SplashScreen';
import RoleSelectionScreen from '../screens/Auth/RoleSelectionScreen';
import ManagerDashboardScreen from '../screens/Manager/ManagerDashboardScreen';
import LiveCheckScreen from '../screens/Manager/LiveCheckScreen';

// Admin auth screens
import AdminAuthGate from '../screens/Admin/AdminScreens/adminauthscreen/AdminAuthGate'; 
import AdminRegisterScreen from '../screens/Admin/AdminScreens/adminauthscreen/AdminRegisterScreen';
import AdminLoginScreen from '../screens/Admin/AdminScreens/adminauthscreen/AdminLoginScreen';
import ManagerFaceRecognitionScreen from '../screens/Manager/ManagerFaceRecognitionScreen';
import ManagerHomeScreen from '../screens/Manager/ManagerdashboardsScreen/ManagerHomeScreen';
import HomeScreen from '../screens/Manager/ManagerdashboardsScreen/HomeScreen';
import SubHome from '../screens/Manager/ManagerdashboardsScreen/SubHomeScreen';
import CartServiceScreen from '../screens/Manager/ManagerdashboardsScreen/modals/CartServiceScreen';
import Marketplace from '../screens/Manager/ManagerdashboardsScreen/MarketplaceScreen';
import Submarket from '../screens/Manager/ManagerdashboardsScreen/submarket';
import Cartproduct from '../screens/Manager/ManagerdashboardsScreen/modals/cartproduct';

// Admin dashboard container (includes sidebar + nested content)
import AdminMainDashboardScreen from '../screens/Admin/AdminScreens/admindashboardscreen/AdminMainDashboardScreen';
import ServicesScreen from '../screens/Admin/AdminScreens/admindashboardscreen/ServicesScreen';
import SubServicesScreen from '../screens/Admin/AdminScreens/admindashboardscreen/SubServicesScreen'; 
import MarketplaceScreen from '../screens/Admin/AdminScreens/admindashboardscreen/MarketplaceScreen';
import SubMarketplaceScreen from '../screens/Admin/AdminScreens/admindashboardscreen/SubMarketplaceScreen';
import FaceRecognitionScreen from '../components/FaceRecognitionScreen';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
    return (
        <NavigationContainer>
            <Stack.Navigator initialRouteName="Splash">
                {/* App entry flow */}
                <Stack.Screen name="Splash" component={SplashScreen} options={{ headerShown: false }} />
                <Stack.Screen name="RoleSelection" component={RoleSelectionScreen} options={{ headerShown: false }} />
                <Stack.Screen name="AdminAuthGate" component={AdminAuthGate} options={{ headerShown: false }} />
                <Stack.Screen name="ManagerDashboard" component={ManagerDashboardScreen} options={{ headerShown: false }} />
                <Stack.Screen name="LiveCheck" component={LiveCheckScreen} options={{headerShown: false}} />
                <Stack.Screen name="ManagerFaceRecognitionScreen" component={ManagerFaceRecognitionScreen} options={{headerShown:false}}/>
                <Stack.Screen name="ManagerHomeScreen" component={ManagerHomeScreen}  options={{headerShown:false}}/>
                <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
                <Stack.Screen name="SubHome" component={SubHome} options={{ headerShown: false }} />
                <Stack.Screen name="CartService" component={CartServiceScreen} options={{ headerShown: false }} />
                <Stack.Screen name="Marketplaces" component={Marketplace} options={{ headerShown: false }} />
                <Stack.Screen name="Submarket" component={Submarket} options={{ headerShown: false }} />
                <Stack.Screen name="cartproduct" component={Cartproduct} options={{ headerShown: false }} />


                <Stack.Screen name="AdminDashboard" component={AdminAuthGate} options={{ headerShown: false }} />
                <Stack.Screen name="AdminRegister" component={AdminRegisterScreen} options={{ headerShown: false }} />
                <Stack.Screen name="AdminLogin" component={AdminLoginScreen} options={{ headerShown: false }} />

                {/* Admin dashboard layout with sidebar + nested navigator */}
                <Stack.Screen name="AdminMainDashboard" component={AdminMainDashboardScreen} options={{ headerShown: false }} />
                <Stack.Screen name="Services" component={ServicesScreen} options={{ headerShown: false }} />
                <Stack.Screen name="SubServices" component={SubServicesScreen} options={{ headerShown: false }} />
                <Stack.Screen name="Marketplace" component={MarketplaceScreen} options={{ headerShown: false }} />
                <Stack.Screen name="SubMarketplace" component={SubMarketplaceScreen} options={{ headerShown: false }} />
                <Stack.Screen name="FaceRecognitionScreen" component={FaceRecognitionScreen} options={{ headerShown: false }} />
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default AppNavigator;