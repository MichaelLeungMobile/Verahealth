import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import ClinicalQuestionScreen from './screens/ClinicalQuestionScreen';
import { COLORS } from './constants/colors';

const Stack = createStackNavigator();

const customTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: COLORS.primary,
    background: COLORS.background,
    card: COLORS.surface,
    text: COLORS.text,
    border: COLORS.border,
  },
};

export default function App() {
  return (
    <>
      <StatusBar style="dark" />
      <NavigationContainer theme={customTheme}>
        <Stack.Navigator
          initialRouteName="ClinicalQuestion"
          screenOptions={{
            headerStyle: {
              backgroundColor: COLORS.surface,
            },
            headerTintColor: COLORS.text,
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          <Stack.Screen
            name="ClinicalQuestion"
            component={ClinicalQuestionScreen}
            options={{
              title: 'Vera Health',
              headerShown: false,
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}
