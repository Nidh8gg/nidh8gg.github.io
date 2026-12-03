import { Ionicons } from '@expo/vector-icons';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isSameDay,
  isToday,
  startOfMonth,
  subMonths,
} from 'date-fns';
import { ru } from 'date-fns/locale';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { ThemeColors } from '../constants/theme';
import { parseISODate, toISODateString } from '../utils/dateUtils';
import { themed } from '../utils/themeStyle';
import styles from './DatePickerModal.scss';

interface DatePickerModalProps {
  visible: boolean;
  selectedDate: string | null;
  colors: ThemeColors;
  onSelect: (isoDate: string | null) => void;
  onClose: () => void;
}

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

/** Простой встроенный календарь для выбора срока выполнения задачи */
export const DatePickerModal: React.FC<DatePickerModalProps> = ({
  visible,
  selectedDate,
  colors,
  onSelect,
  onClose,
}) => {
  const isDark = colors.mode === 'dark';

  const initialMonth = useMemo(() => {
    return (selectedDate && parseISODate(selectedDate)) || new Date();
  }, [selectedDate]);

  const [currentMonth, setCurrentMonth] = useState<Date>(initialMonth);

  useEffect(() => {
    if (visible) {
      setCurrentMonth(initialMonth);
    }
  }, [visible, initialMonth]);

  useEffect(() => {
    if (Platform.OS !== 'web' || !visible || typeof window === 'undefined') {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visible, onClose]);

  const selectedParsed = selectedDate ? parseISODate(selectedDate) : null;

  const calendarCells = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    const days = eachDayOfInterval({ start, end });
    // getDay: 0 = Вс, 1 = Пн ... Преобразуем к Пн = 0 ... Вс = 6
    const offset = (getDay(start) + 6) % 7;
    const leadingBlanks: null[] = Array.from({ length: offset }, () => null);
    return [...leadingBlanks, ...days];
  }, [currentMonth]);

  const monthTitle = format(currentMonth, 'LLLL yyyy', { locale: ru });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable onPress={onClose} style={styles.backdrop}>
        <Pressable
          onPress={(event) => event.stopPropagation()}
          style={[styles.dialog, themed(styles, isDark, 'dialog')]}
        >
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => setCurrentMonth((m) => subMonths(m, 1))}
              style={styles.navButton}
            >
              <Ionicons name="chevron-back" size={20} color={colors.text} />
            </TouchableOpacity>
            <Text
              style={[styles.monthTitle, themed(styles, isDark, 'monthTitle')]}
            >
              {monthTitle.charAt(0).toUpperCase() + monthTitle.slice(1)}
            </Text>
            <TouchableOpacity
              onPress={() => setCurrentMonth((m) => addMonths(m, 1))}
              style={styles.navButton}
            >
              <Ionicons name="chevron-forward" size={20} color={colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.weekRow}>
            {WEEKDAYS.map((day) => (
              <Text
                key={day}
                style={[styles.weekday, themed(styles, isDark, 'weekday')]}
              >
                {day}
              </Text>
            ))}
          </View>

          <View style={styles.grid}>
            {calendarCells.map((day, idx) => {
              if (!day) {
                return <View key={`empty-${idx}`} style={styles.dayCell} />;
              }
              const isSelected = selectedParsed
                ? isSameDay(day, selectedParsed)
                : false;
              const isCurrent = isToday(day);
              return (
                <TouchableOpacity
                  key={day.toISOString()}
                  onPress={() => {
                    onSelect(toISODateString(day));
                    onClose();
                  }}
                  style={[
                    styles.dayCell,
                    isCurrent && [
                      styles.dayCellToday,
                      themed(styles, isDark, 'dayToday'),
                    ],
                    isSelected && themed(styles, isDark, 'daySelected'),
                  ]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      isSelected || isCurrent
                        ? styles.dayTextHighlight
                        : styles.dayTextNormal,
                      themed(
                        styles,
                        isDark,
                        isSelected ? 'dayTextSelected' : 'dayText',
                      ),
                    ]}
                  >
                    {format(day, 'd')}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.footer}>
            <TouchableOpacity
              onPress={() => {
                onSelect(null);
                onClose();
              }}
              style={[styles.footerButton, themed(styles, isDark, 'clearBtn')]}
            >
              <Text
                style={[
                  styles.footerText,
                  themed(styles, isDark, 'clearBtnText'),
                ]}
              >
                Без срока
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.footerButton, themed(styles, isDark, 'closeBtn')]}
            >
              <Text
                style={[
                  styles.footerText,
                  themed(styles, isDark, 'closeBtnText'),
                ]}
              >
                Закрыть
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};
