import { NavigatorScreenParams } from '@react-navigation/native';

/** Уровень приоритета задачи */
export type Priority = 'low' | 'medium' | 'high';

/** Вариант фильтрации задач по статусу */
export type TaskStatusFilter = 'all' | 'active' | 'completed';

/** Вариант сортировки списка задач */
export type SortOption = 'createdAt' | 'dueDate' | 'priority';

/** Цветовая тема приложения */
export type ThemeMode = 'light' | 'dark';

/** Сущность "Задача" (таблица 2.2) */
export interface Task {
  id: string;
  title: string;
  description: string | null;
  isCompleted: boolean;
  priority: Priority;
  categoryId: string | null;
  dueDate: string | null;
  createdAt: string;
  completedAt: string | null;
}

/** Данные для создания или редактирования задачи */
export interface TaskInput {
  title: string;
  description?: string | null;
  priority: Priority;
  categoryId: string | null;
  dueDate: string | null;
}

/** Сущность "Категория" (таблица 2.3) */
export interface Category {
  id: string;
  name: string;
  icon: string;
  isSystem: boolean;
}

/** Сущность "Настройки приложения" (таблица 2.3) */
export interface AppSettings {
  themeMode: ThemeMode;
  defaultSort: SortOption;
  hideCompleted: boolean;
}

/** Параметры маршрутов корневого стека навигации */
export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  TaskForm: { taskId?: string; initialCategoryId?: string | null } | undefined;
};

/** Параметры маршрутов нижней панели вкладок */
export type MainTabParamList = {
  Tasks: { categoryFilter?: string | null } | undefined;
  Categories: undefined;
  Stats: undefined;
};
