import { MAX_TITLE_LENGTH, PRIORITY_WEIGHT } from '../constants/categories';
import { Category, Priority, SortOption, Task, TaskStatusFilter } from '../types';

export interface FilterTasksOptions {
  status: TaskStatusFilter;
  categoryId: string; // 'all' | 'uncategorized' | category.id
  priority: Priority | 'all';
  searchQuery: string;
  sortBy: SortOption;
  hideCompleted: boolean;
}

export interface CategoryStatsItem {
  categoryId: string | null;
  name: string;
  icon: string;
  total: number;
  active: number;
  completed: number;
}

export interface TaskStats {
  total: number;
  completed: number;
  active: number;
  completionRate: number;
  byCategory: CategoryStatsItem[];
}

/** Генерация уникального идентификатора формата UUID v4 */
export function generateId(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const rand = Math.floor(Math.random() * 16);
    const value = char === 'x' ? rand : (rand & 0x3) | 0x8;
    return value.toString(16);
  });
}

/** Валидация заголовка задачи (не пустой, не длиннее 120 символов) */
export function validateTaskTitle(title: string): { valid: boolean; error?: string } {
  const trimmed = title.trim();
  if (!trimmed) {
    return { valid: false, error: 'Введите название задачи' };
  }
  if (trimmed.length > MAX_TITLE_LENGTH) {
    return {
      valid: false,
      error: `Название не должно превышать ${MAX_TITLE_LENGTH} символов`,
    };
  }
  return { valid: true };
}

/** Валидация названия пользовательской категории */
export function validateCategoryName(
  name: string,
  existing: Category[],
): { valid: boolean; error?: string } {
  const trimmed = name.trim();
  if (!trimmed) {
    return { valid: false, error: 'Введите название категории' };
  }
  const duplicate = existing.some(
    (cat) => cat.name.trim().toLowerCase() === trimmed.toLowerCase(),
  );
  if (duplicate) {
    return { valid: false, error: 'Такая категория уже существует' };
  }
  return { valid: true };
}

/** Фильтрация, поиск и сортировка списка задач */
export function filterAndSortTasks(
  tasks: Task[],
  options: FilterTasksOptions,
): Task[] {
  const query = options.searchQuery.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    if (options.hideCompleted && options.status === 'all' && task.isCompleted) {
      return false;
    }
    if (options.status === 'active' && task.isCompleted) return false;
    if (options.status === 'completed' && !task.isCompleted) return false;

    if (options.categoryId === 'uncategorized') {
      if (task.categoryId !== null) return false;
    } else if (options.categoryId !== 'all') {
      if (task.categoryId !== options.categoryId) return false;
    }

    if (options.priority !== 'all' && task.priority !== options.priority) {
      return false;
    }

    if (query) {
      const titleMatch = task.title.toLowerCase().includes(query);
      const descMatch = (task.description ?? '').toLowerCase().includes(query);
      if (!titleMatch && !descMatch) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (options.sortBy === 'priority') {
      const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      if (diff !== 0) return diff;
    }

    if (options.sortBy === 'dueDate') {
      if (a.dueDate && b.dueDate) {
        const cmp = a.dueDate.localeCompare(b.dueDate);
        if (cmp !== 0) return cmp;
      } else if (a.dueDate) {
        return -1;
      } else if (b.dueDate) {
        return 1;
      }
    }

    return b.createdAt.localeCompare(a.createdAt);
  });
}

/** Вычисление сводной статистики продуктивности */
export function calculateTaskStats(
  tasks: Task[],
  categories: Category[],
): TaskStats {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.isCompleted).length;
  const active = total - completed;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const byCategory: CategoryStatsItem[] = categories.map((cat) => {
    const catTasks = tasks.filter((t) => t.categoryId === cat.id);
    const catCompleted = catTasks.filter((t) => t.isCompleted).length;
    return {
      categoryId: cat.id,
      name: cat.name,
      icon: cat.icon,
      total: catTasks.length,
      active: catTasks.length - catCompleted,
      completed: catCompleted,
    };
  });

  const uncategorized = tasks.filter((t) => t.categoryId === null);
  if (uncategorized.length > 0) {
    const uncatCompleted = uncategorized.filter((t) => t.isCompleted).length;
    byCategory.push({
      categoryId: null,
      name: 'Без категории',
      icon: 'folder-open-outline',
      total: uncategorized.length,
      active: uncategorized.length - uncatCompleted,
      completed: uncatCompleted,
    });
  }

  return { total, completed, active, completionRate, byCategory };
}
