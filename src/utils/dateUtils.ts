import {
  addDays,
  format,
  isBefore,
  isToday,
  isTomorrow,
  isYesterday,
  parseISO,
  startOfDay,
} from 'date-fns';
import { ru } from 'date-fns/locale';

export type DueDateStatus = 'overdue' | 'today' | 'upcoming';

export interface DueDateInfo {
  label: string;
  status: DueDateStatus;
}

/** Преобразование Date в строку даты формата ISO 8601 (YYYY-MM-DD) */
export function toISODateString(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/** Быстрые пресеты сроков выполнения */
export function getQuickDates(): { label: string; value: string }[] {
  const now = new Date();
  return [
    { label: 'Сегодня', value: toISODateString(now) },
    { label: 'Завтра', value: toISODateString(addDays(now, 1)) },
    { label: 'Через неделю', value: toISODateString(addDays(now, 7)) },
  ];
}

/** Форматирование текущей даты для заголовка главного экрана */
export function formatHeaderDate(date: Date = new Date()): string {
  const formatted = format(date, 'EEEE, d MMMM', { locale: ru });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

/** Разбор строки ISO 8601 в локальную дату */
export function parseISODate(isoDate: string): Date | null {
  try {
    const parsed = parseISO(isoDate);
    if (Number.isNaN(parsed.getTime())) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** Человекочитаемое представление срока выполнения и его статуса */
export function getDueDateInfo(
  dueDate: string | null,
  isCompleted: boolean,
): DueDateInfo | null {
  if (!dueDate) return null;
  const parsed = parseISODate(dueDate);
  if (!parsed) return null;

  const today = startOfDay(new Date());
  const target = startOfDay(parsed);

  let status: DueDateStatus = 'upcoming';
  if (!isCompleted && isBefore(target, today)) {
    status = 'overdue';
  } else if (isToday(target)) {
    status = 'today';
  }

  let label: string;
  if (isToday(target)) {
    label = 'Сегодня';
  } else if (isTomorrow(target)) {
    label = 'Завтра';
  } else if (isYesterday(target)) {
    label = 'Вчера';
  } else if (target.getFullYear() === today.getFullYear()) {
    label = format(target, 'd MMM', { locale: ru });
  } else {
    label = format(target, 'd MMM yyyy', { locale: ru });
  }

  return { label, status };
}
