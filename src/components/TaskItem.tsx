import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  GestureDetector,
  PanGestureConfig,
  usePanGesture,
} from 'react-native-gesture-handler';
import { PRIORITY_LABELS } from '../constants/categories';
import { ThemeColors } from '../constants/theme';
import { Category, Priority, Task } from '../types';
import { confirmAction } from '../utils/confirmAction';
import { getDueDateInfo } from '../utils/dateUtils';
import { themed } from '../utils/themeStyle';
import styles from './TaskItem.scss';

interface TaskItemProps {
  task: Task;
  category?: Category;
  colors: ThemeColors;
  onToggle: (id: string) => void;
  onPress: (taskId: string) => void;
  onDelete: (id: string) => void;
}

const ACTION_WIDTH = 92;
const FULL_SWIPE_THRESHOLD = -150;
const MAX_SWIPE = 180;

function getPriorityColor(priority: Priority, colors: ThemeColors): string {
  if (priority === 'high') return colors.priorityHigh;
  if (priority === 'medium') return colors.priorityMedium;
  return colors.priorityLow;
}

/** Карточка задачи с поддержкой свайпа влево для удаления (мемоизирована для FlatList) */
export const TaskItem: React.FC<TaskItemProps> = React.memo(
  ({ task, category, colors, onToggle, onPress, onDelete }) => {
    const isDark = colors.mode === 'dark';
    const priorityColor = getPriorityColor(task.priority, colors);
    const dueInfo = getDueDateInfo(task.dueDate, task.isCompleted);

    const dueColor =
      dueInfo?.status === 'overdue'
        ? colors.danger
        : dueInfo?.status === 'today'
          ? colors.primarySoftText
          : colors.textMuted;

    const dueBgToken =
      dueInfo?.status === 'overdue'
        ? 'badgeOverdue'
        : dueInfo?.status === 'today'
          ? 'badgeToday'
          : 'badge';

    const dueTextToken =
      dueInfo?.status === 'overdue'
        ? 'dueOverdue'
        : dueInfo?.status === 'today'
          ? 'dueToday'
          : 'dueUpcoming';

    const [isDeleteHovered, setIsDeleteHovered] = useState(false);
    const translateX = useRef(new Animated.Value(0)).current;
    const isOpenRef = useRef(false);
    const startXRef = useRef(0);
    const currentXRef = useRef(0);
    const didSwipeRef = useRef(false);
    const taskRef = useRef(task);
    const onDeleteRef = useRef(onDelete);

    useEffect(() => {
      taskRef.current = task;
      onDeleteRef.current = onDelete;
    }, [task, onDelete]);

    const backdropOpacity = translateX.interpolate({
      inputRange: [-24, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });

    const animateTo = useCallback(
      (toValue: number) => {
        isOpenRef.current = toValue < 0;
        currentXRef.current = toValue;
        Animated.spring(translateX, {
          toValue,
          useNativeDriver: Platform.OS !== 'web',
          bounciness: 4,
        }).start();
      },
      [translateX],
    );

    const requestDeleteWithConfirm = useCallback(() => {
      const currentTask = taskRef.current;
      animateTo(0);
      confirmAction(
        'Удалить задачу?',
        `Задача «${currentTask.title}» будет удалена без возможности восстановления.`,
        () => onDeleteRef.current(currentTask.id),
      );
    }, [animateTo]);

    const panConfig = useMemo<PanGestureConfig>(() => {
      const config: PanGestureConfig = {
        disableReanimated: true,
        activeOffsetX: [-12, 12],
        failOffsetY: [-10, 10],
        onBegin: () => {
          const base = isOpenRef.current ? -ACTION_WIDTH : 0;
          startXRef.current = base;
          currentXRef.current = base;
          didSwipeRef.current = false;
        },
        onUpdate: (event) => {
          if (Math.abs(event.translationX) > 6) {
            didSwipeRef.current = true;
          }
          const nextX = Math.max(
            -MAX_SWIPE,
            Math.min(0, startXRef.current + event.translationX),
          );
          currentXRef.current = nextX;
          translateX.setValue(nextX);
        },
        onDeactivate: (event) => {
          if (didSwipeRef.current) {
            setTimeout(() => {
              didSwipeRef.current = false;
            }, 150);
          }
          if (event.canceled) {
            const target = isOpenRef.current ? -ACTION_WIDTH : 0;
            if (currentXRef.current !== target) {
              animateTo(target);
            }
            return;
          }
          const finalX = currentXRef.current;
          const isFastFullSwipe = event.velocityX < -1000 && finalX < -70;

          if (finalX <= FULL_SWIPE_THRESHOLD || isFastFullSwipe) {
            requestDeleteWithConfirm();
            return;
          }
          if (finalX <= -44 || (event.velocityX < -400 && finalX < -20)) {
            animateTo(-ACTION_WIDTH);
          } else {
            animateTo(0);
          }
        },
      };

      if (Platform.OS === 'web') {
        // В RNGH 3.3.0 на Web useGesture вызывает setGestureHandlerConfig после attachReadyHandler,
        // сбрасывая touchAction из GestureDetector обратно в 'none'.
        (config as PanGestureConfig & { touchAction?: 'pan-y' }).touchAction =
          'pan-y';
      }

      return config;
    }, [animateTo, requestDeleteWithConfirm, translateX]);

    const panGesture = usePanGesture(panConfig);

    const handleCardPress = () => {
      if (didSwipeRef.current) {
        didSwipeRef.current = false;
        return;
      }
      if (isOpenRef.current) {
        animateTo(0);
        return;
      }
      onPress(task.id);
    };

    return (
      <View style={styles.swipeContainer}>
        {/* Действие удаления под карточкой (появляется при свайпе влево) */}
        <Animated.View
          style={[
            styles.deleteBackdrop,
            themed(styles, isDark, 'deleteBackdrop'),
            { opacity: backdropOpacity },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onDelete(task.id)}
            accessibilityLabel="Удалить задачу"
            style={styles.deleteAction}
          >
            <Ionicons
              name="trash-outline"
              size={20}
              color={colors.primaryText}
            />
            <Text
              style={[
                styles.deleteActionText,
                themed(styles, isDark, 'deleteActionText'),
              ]}
            >
              Удалить
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Сдвигаемая карточка задачи */}
        <GestureDetector gesture={panGesture} touchAction="pan-y">
          <Animated.View
            style={[
              styles.foregroundCard,
              themed(styles, isDark, 'surfaceBg'),
              { transform: [{ translateX }] },
            ]}
          >
            <View style={[styles.card, themed(styles, isDark, 'card')]}>
              <TouchableOpacity
                onPress={() => onToggle(task.id)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: task.isCompleted }}
                accessibilityLabel={
                  task.isCompleted
                    ? `Снять отметку с задачи ${task.title}`
                    : `Отметить задачу ${task.title} выполненной`
                }
                style={[
                  styles.checkbox,
                  themed(
                    styles,
                    isDark,
                    task.isCompleted ? 'checkboxChecked' : 'checkboxBorder',
                  ),
                ]}
              >
                {task.isCompleted && (
                  <Ionicons
                    name="checkmark"
                    size={16}
                    color={colors.primaryText}
                  />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleCardPress}
                style={styles.cardBody}
              >
                <View style={styles.content}>
                  <Text
                    numberOfLines={2}
                    style={[
                      styles.title,
                      themed(
                        styles,
                        isDark,
                        task.isCompleted ? 'titleMuted' : 'title',
                      ),
                      task.isCompleted && styles.titleCompleted,
                    ]}
                  >
                    {task.title}
                  </Text>

                  {!!task.description && (
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.description,
                        themed(styles, isDark, 'description'),
                      ]}
                    >
                      {task.description}
                    </Text>
                  )}

                  <View style={styles.metaRow}>
                    <View
                      style={[styles.badge, themed(styles, isDark, 'badge')]}
                    >
                      <View
                        style={[
                          styles.priorityDot,
                          { backgroundColor: priorityColor },
                        ]}
                      />
                      <Text
                        style={[
                          styles.badgeText,
                          themed(styles, isDark, 'badgeText'),
                        ]}
                      >
                        {PRIORITY_LABELS[task.priority]}
                      </Text>
                    </View>

                    <View
                      style={[styles.badge, themed(styles, isDark, 'badge')]}
                    >
                      <Ionicons
                        name={
                          (category?.icon as keyof typeof Ionicons.glyphMap) ??
                          'folder-open-outline'
                        }
                        size={12}
                        color={colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.badgeText,
                          themed(styles, isDark, 'badgeText'),
                        ]}
                      >
                        {category ? category.name : 'Без категории'}
                      </Text>
                    </View>

                    {dueInfo && (
                      <View
                        style={[
                          styles.badge,
                          themed(styles, isDark, dueBgToken),
                        ]}
                      >
                        <Ionicons
                          name="calendar-outline"
                          size={12}
                          color={dueColor}
                        />
                        <Text
                          style={[
                            styles.badgeText,
                            themed(styles, isDark, dueTextToken),
                          ]}
                        >
                          {dueInfo.label}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              </TouchableOpacity>

              <Pressable
                onPress={requestDeleteWithConfirm}
                onHoverIn={() => setIsDeleteHovered(true)}
                onHoverOut={() => setIsDeleteHovered(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityRole="button"
                accessibilityLabel={`Удалить задачу ${task.title}`}
                style={({ pressed }) => [
                  styles.inlineDeleteBtn,
                  (isDeleteHovered || pressed) &&
                    themed(styles, isDark, 'deleteHover'),
                ]}
              >
                <Ionicons
                  name="trash-outline"
                  size={18}
                  color={isDeleteHovered ? colors.danger : colors.textMuted}
                />
              </Pressable>
            </View>
          </Animated.View>
        </GestureDetector>
      </View>
    );
  },
);

TaskItem.displayName = 'TaskItem';
