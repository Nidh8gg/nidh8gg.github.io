import { useCallback } from 'react';
import { useTasksContext } from '../store/TasksContext';
import { Category } from '../types';

/** Хук для управления категориями задач */
export function useCategories() {
  const { state, dispatch } = useTasksContext();

  const addCategory = useCallback(
    (name: string, icon: string) => {
      dispatch({ type: 'ADD_CATEGORY', payload: { name, icon } });
    },
    [dispatch],
  );

  const deleteCategory = useCallback(
    (id: string) => {
      dispatch({ type: 'DELETE_CATEGORY', payload: id });
    },
    [dispatch],
  );

  const getCategoryById = useCallback(
    (id: string | null): Category | undefined =>
      id ? state.categories.find((cat) => cat.id === id) : undefined,
    [state.categories],
  );

  return {
    categories: state.categories,
    addCategory,
    deleteCategory,
    getCategoryById,
  };
}
