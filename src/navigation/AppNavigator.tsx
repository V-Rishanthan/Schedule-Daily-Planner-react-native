import { MaterialCommunityIcons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { COLORS, SHADOWS, SIZES } from '../theme/theme';
import { RootStackParamList, RootTabParamList } from '../types';

import { AddEditActivityScreen } from '../screens/AddEditActivityScreen';
import { CalendarScreen } from '../screens/CalendarScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { TodayScreen } from '../screens/TodayScreen';

const Tab = createBottomTabNavigator<RootTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
// ...

const CustomTabButton = (props: BottomTabBarButtonProps) => (
    <TouchableOpacity
        style={styles.customAddButton}
        onPress={props.onPress}
        activeOpacity={0.8}
    >
        <View style={styles.customAddButtonInner}>
            {props.children}
        </View>
    </TouchableOpacity>
);

const TabNavigator = () => {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarStyle: styles.tabBar,
                tabBarActiveTintColor: COLORS.primary,
                tabBarInactiveTintColor: COLORS.textMuted,
                tabBarShowLabel: true,
                tabBarLabelStyle: styles.tabLabel,
            }}
        >
            <Tab.Screen
                name="Dashboard"
                component={TodayScreen}
                options={{
                    tabBarLabel: 'Today',
                    tabBarIcon: ({ color, focused }) => (
                        <MaterialCommunityIcons name={focused ? "view-dashboard" : "view-dashboard-outline"} size={24} color={color} />
                    ),
                }}
            />
            <Tab.Screen
                name="Agenda"
                component={CalendarScreen}
                options={{
                    tabBarLabel: 'Calendar',
                    tabBarIcon: ({ color, focused }) => (
                        <MaterialCommunityIcons name={focused ? "calendar-month" : "calendar-month-outline"} size={24} color={color} />
                    ),
                }}
            />
            <Tab.Screen
                name="Add"
                component={View}
                options={{
                    tabBarIcon: ({ color, size }) => (
                        <MaterialCommunityIcons name="plus" size={32} color={COLORS.white} />
                    ),
                    tabBarButton: (props) => (
                        <CustomTabButton {...props} />
                    ),
                }}
                listeners={({ navigation }) => ({
                    tabPress: (e) => {
                        e.preventDefault();
                        (navigation as any).navigate('AddEditActivity');
                    },
                })}
            />
            <Tab.Screen
                name="Stats"
                component={TodayScreen}
                options={{
                    tabBarIcon: ({ color, focused }) => (
                        <MaterialCommunityIcons name={focused ? "chart-pie" : "chart-pie-outline"} size={24} color={color} />
                    ),
                }}
            />
            <Tab.Screen
                name="Settings"
                component={SettingsScreen}
                options={{
                    tabBarIcon: ({ color, focused }) => (
                        <MaterialCommunityIcons name={focused ? "cog" : "cog-outline"} size={24} color={color} />
                    ),
                }}
            />
        </Tab.Navigator>
    );
};

export const AppNavigator = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Main" component={TabNavigator} />
            <Stack.Screen
                name="AddEditActivity"
                component={AddEditActivityScreen}
                options={{
                    presentation: 'modal',
                    animation: 'slide_from_bottom'
                }}
            />
        </Stack.Navigator>
    );
};

const styles = StyleSheet.create({
    tabBar: {
        position: 'absolute',
        bottom: 24,
        left: 20,
        right: 20,
        backgroundColor: COLORS.surface,
        borderRadius: SIZES.radiusXl,
        height: 64,
        borderTopWidth: 0,
        borderWidth: 1,
        borderColor: COLORS.border,
        ...SHADOWS.medium,
        paddingBottom: 8,
        paddingTop: 8,
    },
    tabLabel: {
        fontSize: 10,
        fontWeight: '700',
        marginTop: -4,
    },
    customAddButton: {
        top: -24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    customAddButtonInner: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
        borderColor: COLORS.background,
        ...SHADOWS.medium,
    },
});
