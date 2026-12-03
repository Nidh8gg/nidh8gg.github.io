import { Ionicons } from '@expo/vector-icons';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CATEGORY_ICONS } from '../constants/categories';
import { useCategories } from '../hooks/useCategories';
import { useTasks } from '../hooks/useTasks';
import { useTheme } from '../hooks/useTheme';
import { Category, MainTabParamList } from '../types';
import { confirmAction } from '../utils/confirmAction';
import { validateCategoryName } from '../utils/taskUtils';
import { themed } from '../utils/themeStyle';
import styles from './CategoriesScreen.scss';

type Props = BottomTabScreenProps<MainTabParamList, 'Categories'>;

export const CategoriesScreen: React.FC<Props> = ({ navigation }) => {
  const { categories, addCategory, deleteCategory } = useCategories();
  const { tasks } = useTasks();
  const { colors, isDark } = useTheme();

  const [newName, setNewName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState(CATEGORY_ICONS[0]);
  const [nameError, setNameError] = useState<string | undefined>(undefined);
  const [isNameFocused, setIsNameFocused] = useState(false);

  const countsByCategory = useMemo(() => {
    const map = new Map<string, { active: number; completed: number }>();
    let uncatActive = 0;
    let uncatCompleted = 0;

    tasks.forEach((task) => {
      if (!task.categoryId) {
        if (task.isCompleted) uncatCompleted += 1;
        else uncatActive += 1;
        return;
      }
      const entry = map.get(task.categoryId) ?? { active: 0, completed: 0 };
      if (task.isCompleted) entry.completed += 1;
      else entry.active += 1;
      map.set(task.categoryId, entry);
    });

    return { map, uncatActive, uncatCompleted };
  }, [tasks]);

  const handleAddCategory = () => {
    const validation = validateCategoryName(newName, categories);
    if (!validation.valid) {
      setNameError(validation.error);
      return;
    }
    addCategory(newName, selectedIcon);
    setNewName('');
    setNameError(undefined);
  };

  const handleDeleteCategory = (category: Category) => {
    confirmAction(
      'Удалить категорию?',
      `Категория «${category.name}» будет удалена, а связанные задачи перейдут в «Без категории».`,
      () => deleteCategory(category.id),
    );
  };

  const handleOpenCategory = (categoryId: string | null) => {
    navigation.navigate('Tasks', {
      categoryFilter: categoryId ?? 'uncategorized',
    });
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.container, themed(styles, isDark, 'container')]}
    >
      <View
        style={[styles.header, Platform.OS === 'web' && styles.headerWeb]}
      >
        <Text style={[styles.title, themed(styles, isDark, 'title')]}>
          Категории
        </Text>
        <Text style={[styles.subtitle, themed(styles, isDark, 'subtitle')]}>
          Нажмите на категорию, чтобы открыть ее задачи
        </Text>
      </View>

      {/* Форма создания пользовательской категории */}
      <View style={[styles.createCard, themed(styles, isDark, 'card')]}>
        <Text style={[styles.sectionTitle, themed(styles, isDark, 'title')]}>
          Новая категория
        </Text>
        <View style={styles.inputRow}>
          <TextInput
            value={newName}
            onChangeText={(text) => {
              setNewName(text);
              if (nameError) setNameError(undefined);
            }}
            onFocus={() => setIsNameFocused(true)}
            onBlur={() => setIsNameFocused(false)}
            onSubmitEditing={handleAddCategory}
            returnKeyType="done"
            placeholder="Название категории..."
            placeholderTextColor={colors.textMuted}
            maxLength={30}
            style={[
              styles.input,
              themed(styles, isDark, 'input'),
              themed(styles, isDark, 'title'),
              isNameFocused && themed(styles, isDark, 'inputFocused'),
              Boolean(nameError) && themed(styles, isDark, 'inputError'),
            ]}
          />
          <TouchableOpacity
            onPress={handleAddCategory}
            accessibilityLabel="Добавить категорию"
            style={[styles.addBtn, themed(styles, isDark, 'addBtn')]}
          >
            <Ionicons name="add" size={22} color={colors.primaryText} />
          </TouchableOpacity>
        </View>
        {nameError && (
          <Text style={[styles.errorText, themed(styles, isDark, 'error')]}>
            {nameError}
          </Text>
        )}

        <View style={styles.iconRow}>
          {CATEGORY_ICONS.map((icon) => {
            const selected = selectedIcon === icon;
            return (
              <TouchableOpacity
                key={icon}
                onPress={() => setSelectedIcon(icon)}
                accessibilityLabel={`Выбрать иконку ${icon}`}
                style={[
                  styles.iconOption,
                  themed(
                    styles,
                    isDark,
                    selected ? 'iconOptionSelected' : 'iconOption',
                  ),
                ]}
              >
                <Ionicons
                  name={icon as keyof typeof Ionicons.glyphMap}
                  size={18}
                  color={
                    selected ? colors.primarySoftText : colors.textSecondary
                  }
                />
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Список категорий */}
      <FlatList
        style={styles.list}
        data={categories}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const counts = countsByCategory.map.get(item.id) ?? {
            active: 0,
            completed: 0,
          };
          return (
            <View
              style={[styles.categoryCard, themed(styles, isDark, 'card')]}
            >
              <TouchableOpacity
                onPress={() => handleOpenCategory(item.id)}
                style={styles.categoryMain}
              >
                <View
                  style={[
                    styles.iconBadge,
                    themed(styles, isDark, 'iconBadge'),
                  ]}
                >
                  <Ionicons
                    name={item.icon as keyof typeof Ionicons.glyphMap}
                    size={20}
                    color={colors.primarySoftText}
                  />
                </View>

                <View style={styles.categoryInfo}>
                  <View style={styles.nameRow}>
                    <Text
                      style={[
                        styles.categoryName,
                        themed(styles, isDark, 'title'),
                      ]}
                    >
                      {item.name}
                    </Text>
                    {item.isSystem && (
                      <View
                        style={[
                          styles.systemTag,
                          themed(styles, isDark, 'secondaryBg'),
                        ]}
                      >
                        <Text
                          style={[
                            styles.systemTagText,
                            themed(styles, isDark, 'muted'),
                          ]}
                        >
                          Базовая
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text
                    style={[
                      styles.countsText,
                      themed(styles, isDark, 'subtitle'),
                    ]}
                  >
                    Активных: {counts.active} · Выполнено: {counts.completed}
                  </Text>
                </View>
              </TouchableOpacity>

              {!item.isSystem ? (
                <TouchableOpacity
                  onPress={() => handleDeleteCategory(item)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  accessibilityLabel={`Удалить категорию ${item.name}`}
                  style={styles.deleteIconBtn}
                >
                  <Ionicons
                    name="trash-outline"
                    size={18}
                    color={colors.danger}
                  />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={() => handleOpenCategory(item.id)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  style={styles.chevronBtn}
                >
                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={colors.textMuted}
                  />
                </TouchableOpacity>
              )}
            </View>
          );
        }}
        ListFooterComponent={
          countsByCategory.uncatActive + countsByCategory.uncatCompleted > 0 ? (
            <TouchableOpacity
              onPress={() => handleOpenCategory(null)}
              style={[styles.categoryCard, themed(styles, isDark, 'card')]}
            >
              <View
                style={[
                  styles.iconBadge,
                  themed(styles, isDark, 'secondaryBg'),
                ]}
              >
                <Ionicons
                  name="folder-open-outline"
                  size={20}
                  color={colors.textSecondary}
                />
              </View>
              <View style={styles.categoryInfo}>
                <Text
                  style={[styles.categoryName, themed(styles, isDark, 'title')]}
                >
                  Без категории
                </Text>
                <Text
                  style={[
                    styles.countsText,
                    themed(styles, isDark, 'subtitle'),
                  ]}
                >
                  Активных: {countsByCategory.uncatActive} · Выполнено:{' '}
                  {countsByCategory.uncatCompleted}
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.textMuted}
              />
            </TouchableOpacity>
          ) : undefined
        }
      />
    </SafeAreaView>
  );
};
