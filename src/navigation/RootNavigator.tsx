import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';

import { useAuth } from '../context/AuthContext';
import LockScreen from '../screens/LockScreen';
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
  const { user, isRestoring, isLocked } = useAuth();

  if (isRestoring) {
    return <SplashScreen />;
  }

  return (
    <View style={styles.root}>
      <NavigationContainer theme={navTheme}>
        {user ? <AppNavigator /> : <AuthNavigator />}
      </NavigationContainer>
      {user && isLocked ? <LockScreen /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
