import { useCallback } from 'react';
import { DARK_THEME, LIGHT_THEME } from '../constants/theme';
import { useTasksContext } from '../store/TasksContext';
import { AppSettings, ThemeMode } from '../types';

/** Хук для доступа к теме оформления и настройкам приложения */
export function useTheme() {
  const { state, dispatch } = useTasksContext();
  const { settings } = state;
  const isDark = settings.themeMode === 'dark';
  const colors = isDark ? DARK_THEME : LIGHT_THEME;

  const setThemeMode = useCallback(
    (themeMode: ThemeMode) => {
      dispatch({ type: 'UPDATE_SETTINGS', payload: { themeMode } });
    },
    [dispatch],
  );

  const toggleTheme = useCallback(() => {
    dispatch({
      type: 'UPDATE_SETTINGS',
      payload: { themeMode: isDark ? 'light' : 'dark' },
    });
  }, [dispatch, isDark]);

  const updateSettings = useCallback(
    (changes: Partial<AppSettings>) => {
      dispatch({ type: 'UPDATE_SETTINGS', payload: changes });
    },
    [dispatch],
  );

  return {
    themeMode: settings.themeMode,
    isDark,
    colors,
    settings,
    setThemeMode,
    toggleTheme,
    updateSettings,
  };
}
