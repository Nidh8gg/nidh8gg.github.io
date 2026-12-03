import { AppSettings, Category, Priority, SortOption } from '../types';

/** Системные категории по умолчанию (защищены от удаления) */
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-personal', name: 'Личное', icon: 'person-outline', isSystem: true },
  { id: 'cat-study', name: 'Учеба', icon: 'school-outline', isSystem: true },
  { id: 'cat-work', name: 'Работа', icon: 'briefcase-outline', isSystem: true },
  { id: 'cat-shopping', name: 'Покупки', icon: 'cart-outline', isSystem: true },
];

/** Иконки, доступные при создании пользовательской категории */
export const CATEGORY_ICONS: string[] = [
  'bookmark-outline',
  'home-outline',
  'heart-outline',
  'fitness-outline',
  'airplane-outline',
  'cash-outline',
  'code-slash-outline',
  'musical-notes-outline',
];

export const DEFAULT_SETTINGS: AppSettings = {
  themeMode: 'light',
  defaultSort: 'createdAt',
  hideCompleted: false,
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

export const PRIORITY_WEIGHT: Record<Priority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export const SORT_LABELS: Record<SortOption, string> = {
  createdAt: 'По дате создания',
  dueDate: 'По сроку',
  priority: 'По приоритету',
};

export const MAX_TITLE_LENGTH = 120;
export const MAX_DESCRIPTION_LENGTH = 500;
