import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, View, Text, StyleSheet } from 'react-native';

import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

// Auth screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// Shared
import DoctorSearchScreen from '../screens/DoctorSearchScreen';
import ProfileScreen from '../screens/ProfileScreen';

// Patient
import AppointmentsScreen from '../screens/patient/AppointmentsScreen';
import BookAppointmentScreen from '../screens/patient/BookAppointmentScreen';
import MedicalRecordsScreen from '../screens/patient/MedicalRecordsScreen';

// Doctor
import DoctorAppointmentsScreen from '../screens/doctor/DoctorAppointmentsScreen';

// Secretary
import SecretaryAppointmentsScreen from '../screens/secretary/SecretaryAppointmentsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Emoji-based tab icon (no icon library installed). Scales + brightens when active.
const tabIcon = (emoji: string) => ({ focused }: { focused: boolean }) => (
  <Text style={{ fontSize: focused ? 22 : 19, opacity: focused ? 1 : 0.45 }}>{emoji}</Text>
);

const headerStyle = {
  headerStyle: { backgroundColor: colors.surface },
  headerTitleStyle: { color: colors.text, fontWeight: '800' as const, fontSize: 18 },
  headerShadowVisible: false,
  headerTintColor: colors.primary,
};

const tabScreenOptions = {
  ...headerStyle,
  tabBarActiveTintColor: colors.primary,
  tabBarInactiveTintColor: colors.textFaint,
  tabBarLabelStyle: { fontSize: 11, fontWeight: '600' as const, marginBottom: 4 },
  tabBarStyle: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    height: 62,
    paddingTop: 6,
  },
};

function PatientTabs() {
  return (
    <Tab.Navigator screenOptions={tabScreenOptions}>
      <Tab.Screen name="Appointments" component={AppointmentsScreen}
        options={{ tabBarLabel: 'Appointments', headerTitle: 'My Appointments', tabBarIcon: tabIcon('📅') }} />
      <Tab.Screen name="Records" component={MedicalRecordsScreen}
        options={{ tabBarLabel: 'Records', headerTitle: 'Medical Records', tabBarIcon: tabIcon('📋') }} />
      <Tab.Screen name="Doctors" component={DoctorSearchScreen}
        options={{ tabBarLabel: 'Doctors', headerTitle: 'Find a Doctor', tabBarIcon: tabIcon('🩺') }} />
      <Tab.Screen name="Profile" component={ProfileScreen}
        options={{ tabBarLabel: 'Profile', tabBarIcon: tabIcon('👤') }} />
    </Tab.Navigator>
  );
}

function PatientStack() {
  return (
    <Stack.Navigator screenOptions={headerStyle}>
      <Stack.Screen name="PatientTabs" component={PatientTabs} options={{ headerShown: false }} />
      <Stack.Screen name="BookAppointment" component={BookAppointmentScreen} options={{ title: 'Book Appointment' }} />
    </Stack.Navigator>
  );
}

function DoctorTabs() {
  return (
    <Tab.Navigator screenOptions={tabScreenOptions}>
      <Tab.Screen name="Schedule" component={DoctorAppointmentsScreen}
        options={{ headerTitle: 'My Schedule', tabBarIcon: tabIcon('🗓️') }} />
      <Tab.Screen name="Doctors" component={DoctorSearchScreen}
        options={{ headerTitle: 'Doctors Directory', tabBarIcon: tabIcon('🩺') }} />
      <Tab.Screen name="Profile" component={ProfileScreen}
        options={{ tabBarIcon: tabIcon('👤') }} />
    </Tab.Navigator>
  );
}

function SecretaryTabs() {
  return (
    <Tab.Navigator screenOptions={tabScreenOptions}>
      <Tab.Screen name="Appointments" component={SecretaryAppointmentsScreen}
        options={{ headerTitle: 'All Appointments', tabBarIcon: tabIcon('📅') }} />
      <Tab.Screen name="Doctors" component={DoctorSearchScreen}
        options={{ headerTitle: 'Doctors Directory', tabBarIcon: tabIcon('🩺') }} />
      <Tab.Screen name="Profile" component={ProfileScreen}
        options={{ tabBarIcon: tabIcon('👤') }} />
    </Tab.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.splash}>
        <View style={styles.splashBadge}><Text style={styles.splashBadgeText}>✚</Text></View>
        <Text style={styles.splashTitle}>MediSync</Text>
        <ActivityIndicator color={colors.primary} style={{ marginTop: 16 }} />
      </View>
    );
  }

  const getAppStack = () => {
    if (!user) return <AuthStack />;
    if (user.role === 'doctor') return <DoctorTabs />;
    if (user.role === 'secretary') return <SecretaryTabs />;
    return <PatientStack />;
  };

  return (
    <NavigationContainer>
      {getAppStack()}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg },
  splashBadge: {
    width: 72, height: 72, borderRadius: 22, backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center', marginBottom: 18,
  },
  splashBadgeText: { color: colors.white, fontSize: 36, fontWeight: '800' },
  splashTitle: { fontSize: 28, fontWeight: '800', color: colors.text, letterSpacing: 0.5 },
});
