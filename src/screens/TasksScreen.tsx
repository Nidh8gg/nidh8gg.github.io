import { Ionicons } from '@expo/vector-icons';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TaskItem } from '../components/TaskItem';
import { PRIORITY_LABELS, SORT_LABELS } from '../constants/categories';
import { useCategories } from '../hooks/useCategories';
import { useTasks } from '../hooks/useTasks';
import { useTheme } from '../hooks/useTheme';
import {
  Category,
  MainTabParamList,
  Priority,
  RootStackParamList,
  SortOption,
  Task,
  TaskStatusFilter,
} from '../types';
import { formatHeaderDate } from '../utils/dateUtils';
import { filterAndSortTasks } from '../utils/taskUtils';
import { themed } from '../utils/themeStyle';
import styles from './TasksScreen.scss';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Tasks'>,
  NativeStackScreenProps<RootStackParamList>
>;

const STATUS_OPTIONS: { key: TaskStatusFilter; label: string }[] = [
  { key: 'all', label: 'Все' },
  { key: 'active', label: 'Активные' },
  { key: 'completed', label: 'Выполненные' },
];

const PRIORITY_OPTIONS: { key: Priority | 'all'; label: string }[] = [
  { key: 'all', label: 'Приоритет: Все' },
  { key: 'high', label: PRIORITY_LABELS.high },
  { key: 'medium', label: PRIORITY_LABELS.medium },
  { key: 'low', label: PRIORITY_LABELS.low },
];

const SORT_ORDER: SortOption[] = ['createdAt', 'dueDate', 'priority'];

export const TasksScreen: React.FC<Props> = ({ navigation, route }) => {
  const { tasks, toggleTask, deleteTask } = useTasks();
  const { categories } = useCategories();
  const { colors, isDark, settings } = useTheme();

  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>(settings.defaultSort);

  // Применяем фильтр категории, переданный с экрана "Категории"
  useEffect(() => {
    const incomingFilter = route.params?.categoryFilter;
    if (incomingFilter !== undefined) {
      setCategoryFilter(
        incomingFilter === null || incomingFilter === 'null'
          ? 'uncategorized'
          : incomingFilter,
      );
      navigation.setParams({ categoryFilter: undefined });
    }
  }, [route.params?.categoryFilter, navigation]);

  useEffect(() => {
    setSortBy(settings.defaultSort);
  }, [settings.defaultSort]);

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach((cat) => map.set(cat.id, cat));
    return map;
  }, [categories]);

  const activeCount = useMemo(
    () => tasks.filter((t) => !t.isCompleted).length,
    [tasks],
  );

  const filteredTasks = useMemo(
    () =>
      filterAndSortTasks(tasks, {
        status: statusFilter,
        categoryId: categoryFilter,
        priority: priorityFilter,
        searchQuery,
        sortBy,
        hideCompleted: settings.hideCompleted,
      }),
    [
      tasks,
      statusFilter,
      categoryFilter,
      priorityFilter,
      searchQuery,
      sortBy,
      settings.hideCompleted,
    ],
  );

  const handleToggle = useCallback(
    (id: string) => {
      toggleTask(id);
    },
    [toggleTask],
  );

  const handleDelete = useCallback(
    (id: string) => {
      deleteTask(id);
    },
    [deleteTask],
  );

  const handleOpenTask = useCallback(
    (taskId: string) => {
      navigation.navigate('TaskForm', { taskId });
    },
    [navigation],
  );

  const handleCreateTask = useCallback(() => {
    const initialCategoryId =
      categoryFilter !== 'all' && categoryFilter !== 'uncategorized'
        ? categoryFilter
        : null;
    navigation.navigate(
      'TaskForm',
      initialCategoryId ? { initialCategoryId } : undefined,
    );
  }, [navigation, categoryFilter]);

  const handleCycleSort = useCallback(() => {
    setSortBy((current) => {
      const idx = SORT_ORDER.indexOf(current);
      return SORT_ORDER[(idx + 1) % SORT_ORDER.length];
    });
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: Task }) => (
      <TaskItem
        task={item}
        category={item.categoryId ? categoryMap.get(item.categoryId) : undefined}
        colors={colors}
        onToggle={handleToggle}
        onPress={handleOpenTask}
        onDelete={handleDelete}
      />
    ),
    [categoryMap, colors, handleToggle, handleOpenTask, handleDelete],
  );

  const keyExtractor = useCallback((item: Task) => item.id, []);

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.container, themed(styles, isDark, 'container')]}
    >
      {/* Шапка экрана */}
      <View
        style={[styles.header, Platform.OS === 'web' && styles.headerWeb]}
      >
        <View>
          <Text style={[styles.appTitle, themed(styles, isDark, 'title')]}>
            TooL
          </Text>
          <Text
            style={[styles.dateSubtitle, themed(styles, isDark, 'subtitle')]}
          >
            {formatHeaderDate()}
          </Text>
        </View>
        <View
          style={[styles.counterPill, themed(styles, isDark, 'counterPill')]}
        >
          <Text
            style={[styles.counterText, themed(styles, isDark, 'counterText')]}
          >
            Активных: {activeCount}
          </Text>
        </View>
      </View>

      {/* Поле мгновенного поиска */}
      <View
        style={[
          styles.searchBox,
          themed(styles, isDark, 'searchBox'),
          isSearchFocused && themed(styles, isDark, 'searchBoxFocused'),
        ]}
      >
        <Ionicons name="search-outline" size={18} color={colors.textMuted} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFocus={() => setIsSearchFocused(true)}
          onBlur={() => setIsSearchFocused(false)}
          placeholder="Поиск по названию и описанию..."
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, themed(styles, isDark, 'title')]}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Фильтр по статусу */}
      <View
        style={[
          styles.segmentedControl,
          themed(styles, isDark, 'segmentedBg'),
        ]}
      >
        {STATUS_OPTIONS.map((option) => {
          const isActive = statusFilter === option.key;
          return (
            <TouchableOpacity
              key={option.key}
              onPress={() => setStatusFilter(option.key)}
              style={[
                styles.segmentButton,
                isActive && themed(styles, isDark, 'segmentActive'),
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  isActive
                    ? [
                        styles.segmentTextActive,
                        themed(styles, isDark, 'segmentTextActive'),
                      ]
                    : [
                        styles.segmentTextRegular,
                        themed(styles, isDark, 'subtitle'),
                      ],
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Лента категорий */}
      <View style={styles.chipsWrapper}>
        <View style={styles.chipsContent}>
          <TouchableOpacity
            onPress={() => setCategoryFilter('all')}
            style={[
              styles.chip,
              themed(
                styles,
                isDark,
                categoryFilter === 'all' ? 'chipSelected' : 'chip',
              ),
            ]}
          >
            <Text
              style={[
                styles.chipText,
                themed(
                  styles,
                  isDark,
                  categoryFilter === 'all' ? 'chipTextSelected' : 'subtitle',
                ),
              ]}
            >
              Все категории
            </Text>
          </TouchableOpacity>

          {categories.map((cat) => {
            const selected = categoryFilter === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                onPress={() => setCategoryFilter(cat.id)}
                style={[
                  styles.chip,
                  themed(styles, isDark, selected ? 'chipSelected' : 'chip'),
                ]}
              >
                <Ionicons
                  name={cat.icon as keyof typeof Ionicons.glyphMap}
                  size={14}
                  color={selected ? colors.primaryText : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.chipText,
                    themed(
                      styles,
                      isDark,
                      selected ? 'chipTextSelected' : 'subtitle',
                    ),
                  ]}
                >
                  {cat.name}
                </Text>
              </TouchableOpacity>
            );
          })}

          <TouchableOpacity
            onPress={() => setCategoryFilter('uncategorized')}
            style={[
              styles.chip,
              themed(
                styles,
                isDark,
                categoryFilter === 'uncategorized' ? 'chipSelected' : 'chip',
              ),
            ]}
          >
            <Text
              style={[
                styles.chipText,
                themed(
                  styles,
                  isDark,
                  categoryFilter === 'uncategorized'
                    ? 'chipTextSelected'
                    : 'subtitle',
                ),
              ]}
            >
              Без категории
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Приоритет и сортировка */}
      <View style={styles.toolbarRow}>
        <View style={styles.priorityList}>
          {PRIORITY_OPTIONS.map((opt) => {
            const selected = priorityFilter === opt.key;
            return (
              <TouchableOpacity
                key={opt.key}
                onPress={() => setPriorityFilter(opt.key)}
                style={[
                  styles.smallChip,
                  themed(
                    styles,
                    isDark,
                    selected ? 'smallChipSelected' : 'smallChipBorder',
                  ),
                ]}
              >
                <Text
                  style={[
                    styles.smallChipText,
                    themed(styles, isDark, selected ? 'counterText' : 'muted'),
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          onPress={handleCycleSort}
          style={[styles.sortButton, themed(styles, isDark, 'sortBtn')]}
        >
          <Ionicons
            name="swap-vertical-outline"
            size={14}
            color={colors.primary}
          />
          <Text style={[styles.sortText, themed(styles, isDark, 'subtitle')]}>
            {SORT_LABELS[sortBy]}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Виртуализированный список задач */}
      <FlatList
        style={styles.list}
        data={filteredTasks}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={
          filteredTasks.length === 0 ? styles.emptyList : styles.listContent
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons
              name="checkmark-done-circle-outline"
              size={56}
              color={colors.textMuted}
            />
            <Text style={[styles.emptyTitle, themed(styles, isDark, 'title')]}>
              {tasks.length === 0 ? 'Задач пока нет' : 'Ничего не найдено'}
            </Text>
            <Text
              style={[styles.emptySubtitle, themed(styles, isDark, 'muted')]}
            >
              {tasks.length === 0
                ? 'Нажмите кнопку «+» внизу, чтобы добавить первую задачу'
                : 'Попробуйте изменить поисковый запрос или параметры фильтра'}
            </Text>
          </View>
        }
      />

      {/* Плавающая кнопка добавления задачи (FAB) */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handleCreateTask}
        accessibilityLabel="Добавить задачу"
        style={[styles.fab, themed(styles, isDark, 'fab')]}
      >
        <Ionicons name="add" size={28} color={colors.primaryText} />
      </TouchableOpacity>
    </SafeAreaView>
  );
};
