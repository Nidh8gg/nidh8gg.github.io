import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS } from '../constants/categories';
import { AppSettings, Category, Task } from '../types';

const TASKS_KEY = '@tool_tasks';
const CATEGORIES_KEY = '@tool_categories';
const SETTINGS_KEY = '@tool_settings';

/** Сервис-репозиторий для работы с задачами в локальном хранилище */
export const TaskStorageService = {
  async getTasks(): Promise<Task[]> {
    try {
      const raw = await AsyncStorage.getItem(TASKS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.warn('Не удалось загрузить задачи из хранилища:', error);
      return [];
    }
  },

  async saveTasks(tasks: Task[]): Promise<void> {
    try {
      await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.warn('Не удалось сохранить задачи в хранилище:', error);
    }
  },
};

/** Сервис-репозиторий для работы с категориями в локальном хранилище */
export const CategoryStorageService = {
  async getCategories(): Promise<Category[]> {
    try {
      const raw = await AsyncStorage.getItem(CATEGORIES_KEY);
      if (!raw) {
        await AsyncStorage.setItem(
          CATEGORIES_KEY,
          JSON.stringify(DEFAULT_CATEGORIES),
        );
        return DEFAULT_CATEGORIES;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        await AsyncStorage.setItem(
          CATEGORIES_KEY,
          JSON.stringify(DEFAULT_CATEGORIES),
        );
        return DEFAULT_CATEGORIES;
      }
      return parsed;
    } catch (error) {
      console.warn('Не удалось загрузить категории из хранилища:', error);
      return DEFAULT_CATEGORIES;
    }
  },

  async saveCategories(categories: Category[]): Promise<void> {
    try {
      await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
    } catch (error) {
      console.warn('Не удалось сохранить категории в хранилище:', error);
    }
  },
};

/** Сервис-репозиторий для работы с настройками приложения */
export const SettingsStorageService = {
  async getSettings(): Promise<AppSettings> {
    try {
      const raw = await AsyncStorage.getItem(SETTINGS_KEY);
      if (!raw) return DEFAULT_SETTINGS;
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_SETTINGS, ...parsed };
    } catch (error) {
      console.warn('Не удалось загрузить настройки из хранилища:', error);
      return DEFAULT_SETTINGS;
    }
  },

  async saveSettings(settings: AppSettings): Promise<void> {
    try {
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.warn('Не удалось сохранить настройки в хранилище:', error);
    }
  },
};
