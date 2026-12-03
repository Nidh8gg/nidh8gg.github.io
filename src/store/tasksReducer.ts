import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS } from '../constants/categories';
import { AppSettings, Category, Task, TaskInput } from '../types';
import { generateId } from '../utils/taskUtils';

export interface TasksState {
  tasks: Task[];
  categories: Category[];
  settings: AppSettings;
  isLoaded: boolean;
}

export type TasksAction =
  | {
      type: 'LOAD_DATA';
      payload: {
        tasks: Task[];
        categories: Category[];
        settings: AppSettings;
      };
    }
  | { type: 'ADD_TASK'; payload: TaskInput }
  | { type: 'UPDATE_TASK'; payload: { id: string; changes: TaskInput } }
  | { type: 'TOGGLE_TASK'; payload: string }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'CLEAR_COMPLETED' }
  | { type: 'ADD_CATEGORY'; payload: { name: string; icon: string } }
  | { type: 'DELETE_CATEGORY'; payload: string }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<AppSettings> };

export const initialTasksState: TasksState = {
  tasks: [],
  categories: DEFAULT_CATEGORIES,
  settings: DEFAULT_SETTINGS,
  isLoaded: false,
};

/** Редьюсер управления состоянием задач, категорий и настроек */
export function tasksReducer(
  state: TasksState,
  action: TasksAction,
): TasksState {
  switch (action.type) {
    case 'LOAD_DATA':
      return {
        tasks: action.payload.tasks,
        categories: action.payload.categories,
        settings: action.payload.settings,
        isLoaded: true,
      };

    case 'ADD_TASK': {
      const now = new Date().toISOString();
      const newTask: Task = {
        id: generateId(),
        title: action.payload.title.trim(),
        description: action.payload.description?.trim() || null,
        isCompleted: false,
        priority: action.payload.priority,
        categoryId: action.payload.categoryId,
        dueDate: action.payload.dueDate,
        createdAt: now,
        completedAt: null,
      };
      return { ...state, tasks: [newTask, ...state.tasks] };
    }

    case 'UPDATE_TASK': {
      const { id, changes } = action.payload;
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === id
            ? {
                ...task,
                title: changes.title.trim(),
                description: changes.description?.trim() || null,
                priority: changes.priority,
                categoryId: changes.categoryId,
                dueDate: changes.dueDate,
              }
            : task,
        ),
      };
    }

    case 'TOGGLE_TASK': {
      const now = new Date().toISOString();
      return {
        ...state,
        tasks: state.tasks.map((task) => {
          if (task.id !== action.payload) return task;
          const nextCompleted = !task.isCompleted;
          return {
            ...task,
            isCompleted: nextCompleted,
            completedAt: nextCompleted ? now : null,
          };
        }),
      };
    }

    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.payload),
      };

    case 'CLEAR_COMPLETED':
      return {
        ...state,
        tasks: state.tasks.filter((task) => !task.isCompleted),
      };

    case 'ADD_CATEGORY': {
      const newCategory: Category = {
        id: generateId(),
        name: action.payload.name.trim(),
        icon: action.payload.icon,
        isSystem: false,
      };
      return {
        ...state,
        categories: [...state.categories, newCategory],
      };
    }

    case 'DELETE_CATEGORY': {
      const target = state.categories.find((c) => c.id === action.payload);
      if (!target || target.isSystem) return state;

      // Связанные задачи переводятся в состояние "Без категории" (categoryId = null)
      return {
        ...state,
        categories: state.categories.filter((c) => c.id !== action.payload),
        tasks: state.tasks.map((task) =>
          task.categoryId === action.payload
            ? { ...task, categoryId: null }
            : task,
        ),
      };
    }

    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      };

    default:
      return state;
  }
}
