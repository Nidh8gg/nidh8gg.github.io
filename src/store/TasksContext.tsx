import React, { createContext, useContext, useEffect, useReducer } from 'react';
import {
  CategoryStorageService,
  SettingsStorageService,
  TaskStorageService,
} from '../services/storageService';
import {
  initialTasksState,
  TasksAction,
  tasksReducer,
  TasksState,
} from './tasksReducer';

export { initialTasksState, tasksReducer };
export type { TasksAction, TasksState };

interface TasksContextValue {
  state: TasksState;
  dispatch: React.Dispatch<TasksAction>;
}

export const TasksContext = createContext<TasksContextValue | undefined>(
  undefined,
);

export const TasksProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(tasksReducer, initialTasksState);

  // Загрузка сохраненных данных при старте приложения
  useEffect(() => {
    let isMounted = true;
    async function loadInitialData() {
      const [tasks, categories, settings] = await Promise.all([
        TaskStorageService.getTasks(),
        CategoryStorageService.getCategories(),
        SettingsStorageService.getSettings(),
      ]);
      if (isMounted) {
        dispatch({
          type: 'LOAD_DATA',
          payload: { tasks, categories, settings },
        });
      }
    }
    loadInitialData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Автоматическое сохранение задач при их изменении
  useEffect(() => {
    if (state.isLoaded) {
      TaskStorageService.saveTasks(state.tasks);
    }
  }, [state.tasks, state.isLoaded]);

  // Автоматическое сохранение категорий при их изменении
  useEffect(() => {
    if (state.isLoaded) {
      CategoryStorageService.saveCategories(state.categories);
    }
  }, [state.categories, state.isLoaded]);

  // Автоматическое сохранение настроек при их изменении
  useEffect(() => {
    if (state.isLoaded) {
      SettingsStorageService.saveSettings(state.settings);
    }
  }, [state.settings, state.isLoaded]);

  return (
    <TasksContext.Provider value={{ state, dispatch }}>
      {children}
    </TasksContext.Provider>
  );
};

export function useTasksContext(): TasksContextValue {
  const context = useContext(TasksContext);
  if (!context) {
    throw new Error('useTasksContext must be used inside TasksProvider');
  }
  return context;
}
