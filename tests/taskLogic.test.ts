import assert from 'node:assert/strict';
import test from 'node:test';
import { addDays, subDays } from 'date-fns';
import { DEFAULT_CATEGORIES } from '../src/constants/categories';
import { initialTasksState, tasksReducer } from '../src/store/tasksReducer';
import { Task } from '../src/types';
import { getDueDateInfo, toISODateString } from '../src/utils/dateUtils';
import {
  calculateTaskStats,
  filterAndSortTasks,
  validateCategoryName,
  validateTaskTitle,
} from '../src/utils/taskUtils';

test('TC-02: validateTaskTitle rejects empty/whitespace and overly long titles', () => {
  assert.equal(validateTaskTitle('').valid, false);
  assert.equal(validateTaskTitle('   \t ').valid, false);
  assert.equal(validateTaskTitle('a'.repeat(121)).valid, false);
  assert.equal(validateTaskTitle('  Подготовить доклад  ').valid, true);
});

test('TC-07: validateCategoryName checks non-empty and uniqueness', () => {
  assert.equal(validateCategoryName('', DEFAULT_CATEGORIES).valid, false);
  assert.equal(validateCategoryName('  учеба ', DEFAULT_CATEGORIES).valid, false);
  assert.equal(validateCategoryName('Хобби', DEFAULT_CATEGORIES).valid, true);
});

test('TC-01..TC-05: tasksReducer handles task CRUD and completion toggle', () => {
  let state = tasksReducer(initialTasksState, {
    type: 'ADD_TASK',
    payload: {
      title: '  Подготовить доклад к защите  ',
      description: '  Оформить слайды  ',
      priority: 'high',
      categoryId: 'cat-study',
      dueDate: '2026-12-05',
    },
  });

  assert.equal(state.tasks.length, 1);
  const taskId = state.tasks[0].id;
  assert.equal(state.tasks[0].title, 'Подготовить доклад к защите');
  assert.equal(state.tasks[0].description, 'Оформить слайды');
  assert.equal(state.tasks[0].isCompleted, false);
  assert.equal(state.tasks[0].completedAt, null);

  // TC-03: toggle completed
  state = tasksReducer(state, { type: 'TOGGLE_TASK', payload: taskId });
  assert.equal(state.tasks[0].isCompleted, true);
  assert.ok(state.tasks[0].completedAt);

  // TC-04: update task
  state = tasksReducer(state, {
    type: 'UPDATE_TASK',
    payload: {
      id: taskId,
      changes: {
        title: 'Сдать курсовую',
        description: null,
        priority: 'medium',
        categoryId: 'cat-work',
        dueDate: null,
      },
    },
  });
  assert.equal(state.tasks[0].title, 'Сдать курсовую');
  assert.equal(state.tasks[0].priority, 'medium');
  assert.equal(state.tasks[0].categoryId, 'cat-work');

  // TC-05: delete task
  state = tasksReducer(state, { type: 'DELETE_TASK', payload: taskId });
  assert.equal(state.tasks.length, 0);
});

test('Category management protects system categories and unlinks tasks on custom delete', () => {
  let state = tasksReducer(initialTasksState, {
    type: 'ADD_CATEGORY',
    payload: { name: 'Спорт', icon: 'fitness-outline' },
  });
  const customCat = state.categories.find((c) => c.name === 'Спорт');
  if (!customCat) {
    throw new Error('Custom category was not added');
  }
  assert.equal(customCat.isSystem, false);

  state = tasksReducer(state, {
    type: 'ADD_TASK',
    payload: {
      title: 'Пробежка',
      description: null,
      priority: 'low',
      categoryId: customCat.id,
      dueDate: null,
    },
  });

  // Deleting system category should be ignored
  state = tasksReducer(state, { type: 'DELETE_CATEGORY', payload: 'cat-study' });
  assert.ok(state.categories.some((c) => c.id === 'cat-study'));

  // Deleting custom category removes it and sets task.categoryId = null
  state = tasksReducer(state, {
    type: 'DELETE_CATEGORY',
    payload: customCat.id,
  });
  assert.equal(
    state.categories.some((c) => c.id === customCat.id),
    false,
  );
  assert.equal(state.tasks[0].categoryId, null);
});

test('TC-06..TC-08: filterAndSortTasks filters by status, category, priority, search and sorts correctly', () => {
  const sampleTasks: Task[] = [
    {
      id: '1',
      title: 'Купить молоко',
      description: 'В магазине у дома',
      isCompleted: false,
      priority: 'low',
      categoryId: 'cat-shopping',
      dueDate: '2026-12-10',
      createdAt: '2026-11-30T08:00:00.000Z',
      completedAt: null,
    },
    {
      id: '2',
      title: 'Написать диплом',
      description: 'Глава по React Native',
      isCompleted: false,
      priority: 'high',
      categoryId: 'cat-study',
      dueDate: '2026-12-01',
      createdAt: '2026-11-30T09:00:00.000Z',
      completedAt: null,
    },
    {
      id: '3',
      title: 'Отправить отчет',
      description: null,
      isCompleted: true,
      priority: 'medium',
      categoryId: null,
      dueDate: null,
      createdAt: '2026-11-30T10:00:00.000Z',
      completedAt: '2026-11-30T10:30:00.000Z',
    },
  ];

  // Status filters
  assert.equal(
    filterAndSortTasks(sampleTasks, {
      status: 'active',
      categoryId: 'all',
      priority: 'all',
      searchQuery: '',
      sortBy: 'createdAt',
      hideCompleted: false,
    }).length,
    2,
  );
  assert.equal(
    filterAndSortTasks(sampleTasks, {
      status: 'completed',
      categoryId: 'all',
      priority: 'all',
      searchQuery: '',
      sortBy: 'createdAt',
      hideCompleted: true,
    }).length,
    1,
  );

  // Search trimmed & case-insensitive in description
  const searchRes = filterAndSortTasks(sampleTasks, {
    status: 'all',
    categoryId: 'all',
    priority: 'all',
    searchQuery: '  react native  ',
    sortBy: 'createdAt',
    hideCompleted: false,
  });
  assert.deepEqual(
    searchRes.map((t) => t.id),
    ['2'],
  );

  // Sort by priority
  const byPriority = filterAndSortTasks(sampleTasks, {
    status: 'all',
    categoryId: 'all',
    priority: 'all',
    searchQuery: '',
    sortBy: 'priority',
    hideCompleted: false,
  });
  assert.deepEqual(
    byPriority.map((t) => t.id),
    ['2', '3', '1'],
  );

  // Sort by dueDate (nulls last)
  const byDueDate = filterAndSortTasks(sampleTasks, {
    status: 'all',
    categoryId: 'all',
    priority: 'all',
    searchQuery: '',
    sortBy: 'dueDate',
    hideCompleted: false,
  });
  assert.deepEqual(
    byDueDate.map((t) => t.id),
    ['2', '1', '3'],
  );

  // Stats calculation
  const stats = calculateTaskStats(sampleTasks, DEFAULT_CATEGORIES);
  assert.equal(stats.total, 3);
  assert.equal(stats.active, 2);
  assert.equal(stats.completed, 1);
  assert.equal(stats.completionRate, 33);
  assert.ok(stats.byCategory.some((c) => c.categoryId === null && c.total === 1));
});

test('TC-10 & dateUtils: theme toggle and due date status labeling', () => {
  const darkState = tasksReducer(initialTasksState, {
    type: 'UPDATE_SETTINGS',
    payload: { themeMode: 'dark' },
  });
  assert.equal(darkState.settings.themeMode, 'dark');

  const todayStr = toISODateString(new Date());
  const tomorrowStr = toISODateString(addDays(new Date(), 1));
  const yesterdayStr = toISODateString(subDays(new Date(), 1));

  assert.deepEqual(getDueDateInfo(todayStr, false), {
    label: 'Сегодня',
    status: 'today',
  });
  assert.deepEqual(getDueDateInfo(tomorrowStr, false), {
    label: 'Завтра',
    status: 'upcoming',
  });
  assert.deepEqual(getDueDateInfo(yesterdayStr, false), {
    label: 'Вчера',
    status: 'overdue',
  });
  assert.deepEqual(getDueDateInfo(yesterdayStr, true), {
    label: 'Вчера',
    status: 'upcoming',
  });
});
