import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { TrendingUp, Bell } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '../store/auth.store';
import { useColors } from '../hooks/useColors';
import { navigationRef } from './navigationRef';
import { AppColors } from '../theme';
import {
  AlertsStackParamList,
  StocksStackParamList,
  TabParamList,
} from './types';
import { LoginScreen } from '../screens/LoginScreen';
import { StocksScreen } from '../screens/StocksScreen';
import { StockDetailScreen } from '../screens/StockDetailScreen';
import { AlertsScreen } from '../screens/AlertsScreen';
import { CreateAlertScreen } from '../screens/CreateAlertScreen';

function buildStackScreenOptions(colors: AppColors) {
  return {
    headerStyle: { backgroundColor: colors.background },
    headerTintColor: colors.text,
    headerShadowVisible: false,
    headerTitleStyle: { fontWeight: '700' as const },
    contentStyle: { backgroundColor: colors.background },
  } as const;
}

const StocksStack = createNativeStackNavigator<StocksStackParamList>();
function StocksNavigator() {
  const colors = useColors();
  return (
    <StocksStack.Navigator screenOptions={buildStackScreenOptions(colors)}>
      <StocksStack.Screen
        name="StocksList"
        component={StocksScreen}
        options={{ headerShown: false }}
      />
      <StocksStack.Screen
        name="StockDetail"
        component={StockDetailScreen}
        options={({ route }) => ({ title: route.params.symbol })}
      />
    </StocksStack.Navigator>
  );
}

const AlertsStack = createNativeStackNavigator<AlertsStackParamList>();
function AlertsNavigator() {
  const colors = useColors();
  return (
    <AlertsStack.Navigator screenOptions={buildStackScreenOptions(colors)}>
      <AlertsStack.Screen
        name="AlertsList"
        component={AlertsScreen}
        options={{ headerShown: false }}
      />
      <AlertsStack.Screen
        name="CreateAlert"
        component={CreateAlertScreen}
        options={{ title: 'Nueva alerta' }}
      />
    </AlertsStack.Navigator>
  );
}

const Tab = createBottomTabNavigator<TabParamList>();
function AppTabs() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          height: 60 + insets.bottom,
          paddingTop: 8,
          paddingBottom: insets.bottom + 8,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
      }}>
      <Tab.Screen
        name="StocksTab"
        component={StocksNavigator}
        options={{
          title: 'Mercado',
          tabBarIcon: ({ color, size }) => (
            <TrendingUp color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="AlertsTab"
        component={AlertsNavigator}
        options={{
          title: 'Alertas',
          tabBarIcon: ({ color, size }) => <Bell color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
}

const AuthStack = createNativeStackNavigator();
function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
    </AuthStack.Navigator>
  );
}

export function RootNavigator() {
  const colors = useColors();
  const status = useAuthStore((s) => s.status);

  const navTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: colors.background,
      card: colors.background,
      text: colors.text,
      border: colors.border,
      primary: colors.primary,
    },
  };

  if (status === 'loading') {
    return (
      <View style={[styles.splash, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef} theme={navTheme}>
      {status === 'authenticated' ? <AppTabs /> : <AuthNavigator />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
