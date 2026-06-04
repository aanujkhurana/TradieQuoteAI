import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Constants from 'expo-constants';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { Dashboard } from './src/screens/Dashboard';
import { CreateQuote } from './src/screens/CreateQuote';
import { EditQuote } from './src/screens/EditQuote';
import { ViewQuote } from './src/screens/ViewQuote';

export type RootStackParamList = {
  Dashboard: undefined;
  CreateQuote: undefined;
  EditQuote: { id: string };
  ViewQuote: { id: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const apiUrl = Constants.expoConfig?.extra?.apiUrl;

  if (!apiUrl) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>
          API URL is not configured. Please set API_URL.
        </Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Dashboard" component={Dashboard} />
        <Stack.Screen
          name="CreateQuote"
          component={CreateQuote}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="EditQuote"
          component={EditQuote}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="ViewQuote"
          component={ViewQuote}
          options={{ animation: 'slide_from_right' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#FAFAFA',
  },
  errorText: {
    fontSize: 16,
    color: '#B00020',
    textAlign: 'center',
  },
});
