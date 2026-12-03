import { Ionicons } from '@expo/vector-icons';
import { useHeaderHeight } from '@react-navigation/elements';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DatePickerModal } from '../components/DatePickerModal';
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
  PRIORITY_LABELS,
} from '../constants/categories';
import { useCategories } from '../hooks/useCategories';
import { useTasks } from '../hooks/useTasks';
import { useTheme } from '../hooks/useTheme';
import { Priority, RootStackParamList } from '../types';
import { confirmAction } from '../utils/confirmAction';
import { getDueDateInfo, getQuickDates } from '../utils/dateUtils';
import { validateTaskTitle } from '../utils/taskUtils';
import { themed } from '../utils/themeStyle';
import styles from './TaskFormScreen.scss';

type Props = NativeStackScreenProps<RootStackParamList, 'TaskForm'>;

const PRIORITIES: Priority[] = ['low', 'medium', 'high'];

export const TaskFormScreen: React.FC<Props> = ({ navigation, route }) => {
  const { taskId, initialCategoryId } = route.params ?? {};
  const { tasks, addTask, updateTask, deleteTask } = useTasks();
  const { categories } = useCategories();
  const { colors, isDark } = useTheme();
  const headerHeight = useHeaderHeight();

  const editingTask = useMemo(
    () => (taskId ? tasks.find((t) => t.id === taskId) : undefined),
    [taskId, tasks],
  );
  const isEditing = Boolean(editingTask);

  const [title, setTitle] = useState(editingTask?.title ?? '');
  const [description, setDescription] = useState(
    editingTask?.description ?? '',
  );
  const [priority, setPriority] = useState<Priority>(
    editingTask?.priority ?? 'medium',
  );
  const [categoryId, setCategoryId] = useState<string | null>(
    editingTask ? editingTask.categoryId : (initialCategoryId ?? null),
  );
  const [dueDate, setDueDate] = useState<string | null>(
    editingTask?.dueDate ?? null,
  );
  const [titleError, setTitleError] = useState<string | undefined>(undefined);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isTitleFocused, setIsTitleFocused] = useState(false);
  const [isDescriptionFocused, setIsDescriptionFocused] = useState(false);

  const quickDates = useMemo(() => getQuickDates(), []);

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description ?? '');
      setPriority(editingTask.priority);
      setCategoryId(editingTask.categoryId);
      setDueDate(editingTask.dueDate);
    }
  }, [editingTask]);

  useEffect(() => {
    navigation.setOptions({
      title: isEditing ? 'Редактирование задачи' : 'Новая задача',
    });
  }, [isEditing, navigation]);

  const goBackSafe = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('MainTabs');
    }
  };

  const handleSave = () => {
    const validation = validateTaskTitle(title);
    if (!validation.valid) {
      setTitleError(validation.error);
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      priority,
      categoryId,
      dueDate,
    };

    if (editingTask) {
      updateTask(editingTask.id, payload);
    } else {
      addTask(payload);
    }
    goBackSafe();
  };

  const handleDelete = () => {
    if (!editingTask) return;
    confirmAction(
      'Удалить задачу?',
      `Задача «${editingTask.title}» будет удалена без возможности восстановления.`,
      () => {
        deleteTask(editingTask.id);
        goBackSafe();
      },
    );
  };

  const selectedDueInfo = getDueDateInfo(dueDate, false);

  return (
    <SafeAreaView
      edges={['bottom', 'left', 'right']}
      style={[styles.container, themed(styles, isDark, 'container')]}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? headerHeight : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Название задачи */}
          <Text style={[styles.label, themed(styles, isDark, 'label')]}>
            Название задачи *
          </Text>
          <TextInput
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              if (titleError) setTitleError(undefined);
            }}
            onFocus={() => setIsTitleFocused(true)}
            onBlur={() => setIsTitleFocused(false)}
            placeholder="Например: Подготовить доклад к защите"
            placeholderTextColor={colors.textMuted}
            autoFocus={!isEditing}
            maxLength={MAX_TITLE_LENGTH}
            style={[
              styles.input,
              themed(styles, isDark, 'input'),
              themed(styles, isDark, 'label'),
              isTitleFocused && themed(styles, isDark, 'inputFocused'),
              Boolean(titleError) && themed(styles, isDark, 'inputError'),
            ]}
          />
          {titleError && (
            <Text style={[styles.errorText, themed(styles, isDark, 'error')]}>
              {titleError}
            </Text>
          )}

          {/* Описание */}
          <Text style={[styles.label, themed(styles, isDark, 'label')]}>
            Описание
          </Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            onFocus={() => setIsDescriptionFocused(true)}
            onBlur={() => setIsDescriptionFocused(false)}
            placeholder="Дополнительные заметки или детали..."
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={3}
            maxLength={MAX_DESCRIPTION_LENGTH}
            textAlignVertical="top"
            style={[
              styles.input,
              styles.textarea,
              themed(styles, isDark, 'input'),
              themed(styles, isDark, 'label'),
              isDescriptionFocused && themed(styles, isDark, 'inputFocused'),
            ]}
          />

          {/* Приоритет */}
          <Text style={[styles.label, themed(styles, isDark, 'label')]}>
            Приоритет
          </Text>
          <View style={styles.priorityRow}>
            {PRIORITIES.map((item) => {
              const selected = priority === item;
              const accent =
                item === 'high'
                  ? colors.priorityHigh
                  : item === 'medium'
                    ? colors.priorityMedium
                    : colors.priorityLow;
              return (
                <TouchableOpacity
                  key={item}
                  onPress={() => setPriority(item)}
                  style={[
                    styles.priorityBtn,
                    themed(styles, isDark, 'chip'),
                    selected && {
                      backgroundColor: accent,
                      borderColor: accent,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.priorityText,
                      themed(
                        styles,
                        isDark,
                        selected ? 'selectedText' : 'subtitle',
                      ),
                    ]}
                  >
                    {PRIORITY_LABELS[item]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Категория */}
          <Text style={[styles.label, themed(styles, isDark, 'label')]}>
            Категория
          </Text>
          <View style={styles.wrapRow}>
            <TouchableOpacity
              onPress={() => setCategoryId(null)}
              style={[
                styles.chip,
                themed(
                  styles,
                  isDark,
                  categoryId === null ? 'chipSelected' : 'chip',
                ),
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  themed(
                    styles,
                    isDark,
                    categoryId === null ? 'selectedText' : 'subtitle',
                  ),
                ]}
              >
                Без категории
              </Text>
            </TouchableOpacity>

            {categories.map((cat) => {
              const selected = categoryId === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => setCategoryId(cat.id)}
                  style={[
                    styles.chip,
                    themed(styles, isDark, selected ? 'chipSelected' : 'chip'),
                  ]}
                >
                  <Ionicons
                    name={cat.icon as keyof typeof Ionicons.glyphMap}
                    size={15}
                    color={selected ? colors.primaryText : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.chipText,
                      themed(
                        styles,
                        isDark,
                        selected ? 'selectedText' : 'subtitle',
                      ),
                    ]}
                  >
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Срок выполнения */}
          <Text style={[styles.label, themed(styles, isDark, 'label')]}>
            Срок выполнения
          </Text>
          <View style={styles.wrapRow}>
            <TouchableOpacity
              onPress={() => setDueDate(null)}
              style={[
                styles.chip,
                themed(
                  styles,
                  isDark,
                  dueDate === null ? 'chipSelected' : 'chip',
                ),
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  themed(
                    styles,
                    isDark,
                    dueDate === null ? 'selectedText' : 'subtitle',
                  ),
                ]}
              >
                Без срока
              </Text>
            </TouchableOpacity>

            {quickDates.map((preset) => {
              const selected = dueDate === preset.value;
              return (
                <TouchableOpacity
                  key={preset.value}
                  onPress={() => setDueDate(preset.value)}
                  style={[
                    styles.chip,
                    themed(styles, isDark, selected ? 'chipSelected' : 'chip'),
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      themed(
                        styles,
                        isDark,
                        selected ? 'selectedText' : 'subtitle',
                      ),
                    ]}
                  >
                    {preset.label}
                  </Text>
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              onPress={() => setIsCalendarOpen(true)}
              style={[styles.chip, themed(styles, isDark, 'calendarChip')]}
            >
              <Ionicons
                name="calendar-outline"
                size={15}
                color={colors.primarySoftText}
              />
              <Text
                style={[
                  styles.chipText,
                  themed(styles, isDark, 'calendarChipText'),
                ]}
              >
                {selectedDueInfo
                  ? `Дата: ${selectedDueInfo.label}`
                  : 'Выбрать дату'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Кнопки действий */}
          <View style={styles.actions}>
            <TouchableOpacity
              onPress={handleSave}
              style={[styles.saveButton, themed(styles, isDark, 'saveBtn')]}
            >
              <Ionicons
                name="checkmark-outline"
                size={20}
                color={colors.primaryText}
              />
              <Text
                style={[
                  styles.saveButtonText,
                  themed(styles, isDark, 'selectedText'),
                ]}
              >
                Сохранить
              </Text>
            </TouchableOpacity>

            {isEditing && (
              <TouchableOpacity
                onPress={handleDelete}
                style={[
                  styles.deleteButton,
                  themed(styles, isDark, 'deleteBtn'),
                ]}
              >
                <Ionicons
                  name="trash-outline"
                  size={18}
                  color={colors.danger}
                />
                <Text
                  style={[
                    styles.deleteButtonText,
                    themed(styles, isDark, 'error'),
                  ]}
                >
                  Удалить задачу
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <DatePickerModal
        visible={isCalendarOpen}
        selectedDate={dueDate}
        colors={colors}
        onSelect={setDueDate}
        onClose={() => setIsCalendarOpen(false)}
      />
    </SafeAreaView>
  );
};
