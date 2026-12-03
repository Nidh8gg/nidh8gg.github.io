import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { Platform, View, useWindowDimensions } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  SafeAreaProvider,
  initialWindowMetrics,
} from 'react-native-safe-area-context';
import styles from './App.scss';
import {
  ConfirmDialogRequest,
  ConfirmModal,
} from './src/components/ConfirmModal';
import { useTasks } from './src/hooks/useTasks';
import { useTheme } from './src/hooks/useTheme';
import { AppNavigator } from './src/navigation/AppNavigator';
import { TasksProvider } from './src/store/TasksContext';
import { registerConfirmHandler } from './src/utils/confirmAction';
import { themed } from './src/utils/themeStyle';
import { syncWebTheme } from './src/utils/webStyles';

SplashScreen.preventAutoHideAsync().catch(() => {});

const WEB_MAX_WIDTH = 760;

const AppContent: React.FC = () => {
  const { isLoaded } = useTasks();
  const { colors, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const [confirmRequest, setConfirmRequest] =
    useState<ConfirmDialogRequest | null>(null);

  useEffect(() => {
    syncWebTheme(colors);
  }, [colors]);

  useEffect(() => {
    if (isLoaded) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [isLoaded]);

  useEffect(() => {
    registerConfirmHandler((request) => setConfirmRequest(request));
    return () => registerConfirmHandler(null);
  }, []);

  const handleCancelConfirm = useCallback(() => {
    setConfirmRequest(null);
  }, []);

  const handleAcceptConfirm = useCallback(() => {
    const action = confirmRequest?.onConfirm;
    setConfirmRequest(null);
    action?.();
  }, [confirmRequest]);

  const isWideWeb = Platform.OS === 'web' && width > WEB_MAX_WIDTH;

  const content = isLoaded ? (
    <AppNavigator />
  ) : (
    <View style={[styles.loadingShell, themed(styles, isDark, 'innerBg')]} />
  );

  return (
    <View
      style={[
        styles.outerContainer,
        themed(
          styles,
          isDark,
          Platform.OS === 'web' ? 'outerWebBg' : 'outerBg',
        ),
      ]}
    >
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View
        style={[
          styles.innerContainer,
          themed(styles, isDark, 'innerBg'),
          isWideWeb && [
            styles.innerContainerWide,
            themed(styles, isDark, 'innerBorder'),
          ],
        ]}
      >
        {content}
      </View>
      <ConfirmModal
        request={confirmRequest}
        colors={colors}
        onCancel={handleCancelConfirm}
        onConfirm={handleAcceptConfirm}
      />
    </View>
  );
};

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <TasksProvider>
          <AppContent />
        </TasksProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
