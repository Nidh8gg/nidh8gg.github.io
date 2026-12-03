import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  DarkTheme,
  DefaultTheme,
  LinkingOptions,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Linking from 'expo-linking';
import React from 'react';
import { Platform, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../hooks/useTheme';
import { CategoriesScreen } from '../screens/CategoriesScreen';
import { StatsSettingsScreen } from '../screens/StatsSettingsScreen';
import { TaskFormScreen } from '../screens/TaskFormScreen';
import { TasksScreen } from '../screens/TasksScreen';
import { MainTabParamList, RootStackParamList } from '../types';
import styles from './AppNavigator.scss';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const basePath = (process.env.EXPO_PUBLIC_BASE_URL ?? '')
  .trim()
  .replace(/^\/+|\/+$/g, '');

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: Platform.OS === 'web' ? [] : [Linking.createURL('/')],
  config: {
    ...(Platform.OS === 'web' && basePath ? { path: basePath } : {}),
    initialRouteName: 'MainTabs',
    screens: {
      MainTabs: {
        screens: {
          Tasks: '',
          Categories: 'categories',
          Stats: 'stats',
        },
      },
      TaskForm: 'task',
    },
  },
};

const MainTabs: React.FC = () => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const tabBarPaddingBottom = Math.max(
    insets.bottom,
    Platform.OS === 'web' ? 6 : 8,
  );
  const tabBarHeight =
    (Platform.OS === 'web' ? 62 : 56) + tabBarPaddingBottom;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelPosition: 'below-icon',
        tabBarHideOnKeyboard: Platform.OS !== 'web',
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
          height: tabBarHeight,
          paddingTop: 6,
          paddingBottom: tabBarPaddingBottom,
        },
        tabBarItemStyle: styles.tabBarItem,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarIcon: ({ color, size, focused }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'checkbox-outline';
          if (route.name === 'Tasks') {
            iconName = focused ? 'checkbox' : 'checkbox-outline';
          } else if (route.name === 'Categories') {
            iconName = focused ? 'grid' : 'grid-outline';
          } else if (route.name === 'Stats') {
            iconName = focused ? 'stats-chart' : 'stats-chart-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Tasks"
        component={TasksScreen}
        options={{ title: 'Задачи' }}
      />
      <Tab.Screen
        name="Categories"
        component={CategoriesScreen}
        options={{ title: 'Категории' }}
      />
      <Tab.Screen
        name="Stats"
        component={StatsSettingsScreen}
        options={{ title: 'Статистика' }}
      />
    </Tab.Navigator>
  );
};

export const AppNavigator: React.FC = () => {
  const { colors, isDark } = useTheme();

  const navigationTheme = isDark
    ? {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: colors.background,
          card: colors.surface,
          text: colors.text,
          border: colors.border,
          primary: colors.primary,
        },
      }
    : {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: colors.background,
          card: colors.surface,
          text: colors.text,
          border: colors.border,
          primary: colors.primary,
        },
      };

  return (
    <NavigationContainer
      theme={navigationTheme}
      linking={linking}
      documentTitle={{
        formatter: (options) =>
          options?.title ? `${options.title} — TooL` : 'TooL — Список задач',
      }}
    >
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="TaskForm"
          component={TaskFormScreen}
          options={({ navigation }) => ({
            presentation: 'modal',
            title: 'Новая задача',
            headerBackTitle: 'Назад',
            ...(Platform.OS === 'web' || Platform.OS === 'ios'
              ? {
                  headerLeft: () => (
                    <TouchableOpacity
                      onPress={() => {
                        if (navigation.canGoBack()) {
                          navigation.goBack();
                        } else {
                          navigation.navigate('MainTabs');
                        }
                      }}
                      accessibilityRole="button"
                      accessibilityLabel="Назад к списку задач"
                      style={styles.webBackButton}
                    >
                      <Ionicons
                        name={Platform.OS === 'ios' ? 'close' : 'arrow-back'}
                        size={22}
                        color={colors.text}
                      />
                    </TouchableOpacity>
                  ),
                }
              : {}),
          })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
