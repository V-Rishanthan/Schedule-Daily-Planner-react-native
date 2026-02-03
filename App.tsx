import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ActivitiesProvider } from './src/context/ActivitiesContext';
import { SettingsProvider } from './src/context/SettingsContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { requestPermissions } from './src/services/notifications';
import { COLORS } from './src/theme/theme';

export default function App() {
    useEffect(() => {
        // Request notification permissions on mount
        const setup = async () => {
            try {
                await requestPermissions();
            } catch (error) {
                console.warn('Notification permissions ignored in Expo Go or error:', error);
            }
        };
        setup();
    }, []);

    return (
        <SafeAreaProvider>
            <NavigationContainer>
                <SettingsProvider>
                    <ActivitiesProvider>
                        <View style={styles.container}>
                            <StatusBar style="light" />
                            <AppNavigator />
                        </View>
                    </ActivitiesProvider>
                </SettingsProvider>
            </NavigationContainer>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
});
