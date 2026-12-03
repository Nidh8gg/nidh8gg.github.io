import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import {
  ScrollView,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SORT_LABELS } from '../constants/categories';
import { useCategories } from '../hooks/useCategories';
import { useTasks } from '../hooks/useTasks';
import { useTheme } from '../hooks/useTheme';
import { SortOption } from '../types';
import { confirmAction } from '../utils/confirmAction';
import { calculateTaskStats } from '../utils/taskUtils';
import { themed } from '../utils/themeStyle';
import styles from './StatsSettingsScreen.scss';

const SORT_OPTIONS: SortOption[] = ['createdAt', 'dueDate', 'priority'];

export const StatsSettingsScreen: React.FC = () => {
  const { tasks, clearCompleted } = useTasks();
  const { categories } = useCategories();
  const { colors, isDark, settings, toggleTheme, updateSettings } = useTheme();

  const stats = useMemo(
    () => calculateTaskStats(tasks, categories),
    [tasks, categories],
  );

  const handleClearCompleted = () => {
    if (stats.completed === 0) return;
    confirmAction(
      'Очистить выполненные задачи?',
      `Будет удалено выполненных задач: ${stats.completed}.`,
      clearCompleted,
      'Очистить',
    );
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.container, themed(styles, isDark, 'container')]}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={[styles.screenTitle, themed(styles, isDark, 'title')]}>
          Статистика и настройки
        </Text>

        {/* Сводка продуктивности */}
        <View style={[styles.card, themed(styles, isDark, 'card')]}>
          <Text style={[styles.cardTitle, themed(styles, isDark, 'title')]}>
            Продуктивность
          </Text>

          <View style={styles.metricsRow}>
            <View
              style={[styles.metricBox, themed(styles, isDark, 'metricBox')]}
            >
              <Text
                style={[styles.metricValue, themed(styles, isDark, 'title')]}
              >
                {stats.total}
              </Text>
              <Text
                style={[styles.metricLabel, themed(styles, isDark, 'muted')]}
              >
                Всего
              </Text>
            </View>
            <View
              style={[styles.metricBox, themed(styles, isDark, 'metricBox')]}
            >
              <Text
                style={[
                  styles.metricValue,
                  themed(styles, isDark, 'primaryText'),
                ]}
              >
                {stats.active}
              </Text>
              <Text
                style={[styles.metricLabel, themed(styles, isDark, 'muted')]}
              >
                Активных
              </Text>
            </View>
            <View
              style={[styles.metricBox, themed(styles, isDark, 'metricBox')]}
            >
              <Text
                style={[
                  styles.metricValue,
                  themed(styles, isDark, 'successText'),
                ]}
              >
                {stats.completed}
              </Text>
              <Text
                style={[styles.metricLabel, themed(styles, isDark, 'muted')]}
              >
                Выполнено
              </Text>
            </View>
          </View>

          {/* Прогресс-бар */}
          <View style={styles.progressHeader}>
            <Text
              style={[styles.progressLabel, themed(styles, isDark, 'subtitle')]}
            >
              Общий прогресс
            </Text>
            <Text
              style={[
                styles.progressPercent,
                themed(styles, isDark, 'primaryText'),
              ]}
            >
              {stats.completionRate}%
            </Text>
          </View>
          <View
            style={[styles.progressTrack, themed(styles, isDark, 'trackBg')]}
          >
            <View
              style={[
                styles.progressFill,
                themed(styles, isDark, 'primaryFill'),
                { width: `${stats.completionRate}%` },
              ]}
            />
          </View>

          {/* Распределение по категориям */}
          <Text style={[styles.subHeader, themed(styles, isDark, 'title')]}>
            По категориям
          </Text>
          {stats.byCategory.map((item) => {
            const pct =
              item.total > 0
                ? Math.round((item.completed / item.total) * 100)
                : 0;
            return (
              <View
                key={item.categoryId ?? 'uncategorized'}
                style={styles.catStatRow}
              >
                <View style={styles.catStatHeader}>
                  <View style={styles.catNameGroup}>
                    <Ionicons
                      name={item.icon as keyof typeof Ionicons.glyphMap}
                      size={15}
                      color={colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.catStatName,
                        themed(styles, isDark, 'title'),
                      ]}
                    >
                      {item.name}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.catStatCount,
                      themed(styles, isDark, 'subtitle'),
                    ]}
                  >
                    {item.completed} / {item.total}
                  </Text>
                </View>
                <View
                  style={[styles.miniTrack, themed(styles, isDark, 'trackBg')]}
                >
                  <View
                    style={[
                      styles.miniFill,
                      themed(styles, isDark, 'successFill'),
                      { width: `${pct}%` },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>

        {/* Настройки приложения */}
        <View style={[styles.card, themed(styles, isDark, 'card')]}>
          <Text style={[styles.cardTitle, themed(styles, isDark, 'title')]}>
            Настройки
          </Text>

          <View
            style={[
              styles.settingRow,
              themed(styles, isDark, 'settingBorder'),
            ]}
          >
            <View style={styles.settingInfo}>
              <Ionicons
                name={isDark ? 'moon-outline' : 'sunny-outline'}
                size={20}
                color={colors.primary}
              />
              <View style={styles.settingTextCol}>
                <Text
                  style={[styles.settingTitle, themed(styles, isDark, 'title')]}
                >
                  Темная тема
                </Text>
                <Text
                  style={[styles.settingDesc, themed(styles, isDark, 'muted')]}
                >
                  {isDark ? 'Включена темная палитра' : 'Включена светлая палитра'}
                </Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{
                false: colors.border,
                true: colors.primary,
              }}
            />
          </View>

          <View
            style={[
              styles.settingRow,
              themed(styles, isDark, 'settingBorder'),
            ]}
          >
            <View style={styles.settingInfo}>
              <Ionicons
                name="eye-off-outline"
                size={20}
                color={colors.primary}
              />
              <View style={styles.settingTextCol}>
                <Text
                  style={[styles.settingTitle, themed(styles, isDark, 'title')]}
                >
                  Скрывать выполненные
                </Text>
                <Text
                  style={[styles.settingDesc, themed(styles, isDark, 'muted')]}
                >
                  Во вкладке статуса «Все»
                </Text>
              </View>
            </View>
            <Switch
              value={settings.hideCompleted}
              onValueChange={(value) =>
                updateSettings({ hideCompleted: value })
              }
              trackColor={{
                false: colors.border,
                true: colors.primary,
              }}
            />
          </View>

          <Text style={[styles.sortTitle, themed(styles, isDark, 'title')]}>
            Сортировка по умолчанию
          </Text>
          <View style={styles.sortChipsRow}>
            {SORT_OPTIONS.map((opt) => {
              const selected = settings.defaultSort === opt;
              return (
                <TouchableOpacity
                  key={opt}
                  onPress={() => updateSettings({ defaultSort: opt })}
                  style={[
                    styles.sortChip,
                    themed(
                      styles,
                      isDark,
                      selected ? 'sortChipSelected' : 'sortChip',
                    ),
                  ]}
                >
                  <Text
                    style={[
                      styles.sortChipText,
                      themed(
                        styles,
                        isDark,
                        selected ? 'chipSelectedText' : 'subtitle',
                      ),
                    ]}
                  >
                    {SORT_LABELS[opt]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            disabled={stats.completed === 0}
            onPress={handleClearCompleted}
            style={[
              styles.clearBtn,
              themed(
                styles,
                isDark,
                stats.completed > 0 ? 'clearBtnActive' : 'clearBtnInactive',
              ),
              stats.completed === 0 && styles.clearBtnDisabled,
            ]}
          >
            <Ionicons
              name="trash-outline"
              size={18}
              color={stats.completed > 0 ? colors.danger : colors.textMuted}
            />
            <Text
              style={[
                styles.clearBtnText,
                themed(
                  styles,
                  isDark,
                  stats.completed > 0 ? 'dangerText' : 'muted',
                ),
              ]}
            >
              Очистить выполненные ({stats.completed})
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
