import { useCallback } from 'react';
import { useTasksContext } from '../store/TasksContext';
import { TaskInput } from '../types';

/** Хук для управления задачами (ViewModel слой) */
export function useTasks() {
  const { state, dispatch } = useTasksContext();

  const addTask = useCallback(
    (input: TaskInput) => {
      dispatch({ type: 'ADD_TASK', payload: input });
    },
    [dispatch],
  );

  const updateTask = useCallback(
    (id: string, changes: TaskInput) => {
      dispatch({ type: 'UPDATE_TASK', payload: { id, changes } });
    },
    [dispatch],
  );

  const toggleTask = useCallback(
    (id: string) => {
      dispatch({ type: 'TOGGLE_TASK', payload: id });
    },
    [dispatch],
  );

  const deleteTask = useCallback(
    (id: string) => {
      dispatch({ type: 'DELETE_TASK', payload: id });
    },
    [dispatch],
  );

  const clearCompleted = useCallback(() => {
    dispatch({ type: 'CLEAR_COMPLETED' });
  }, [dispatch]);

  return {
    tasks: state.tasks,
    isLoaded: state.isLoaded,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    clearCompleted,
  };
}
