import { DefaultTheme, NavigationContainer } from '@react-navigation/native';

import { useAuth } from '../context/AuthContext';
import SplashScreen from '../screens/SplashScreen';
import { colors } from '../theme';
import AppNavigator from './AppNavigator';
import AuthNavigator from './AuthNavigator';

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
  },
};

export default function RootNavigator() {
  const { user, isRestoring } = useAuth();

  if (isRestoring) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer theme={navTheme}>
      {/* Protected routes: the app stack only exists while a user is signed in. */}
      {user ? <AppNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
