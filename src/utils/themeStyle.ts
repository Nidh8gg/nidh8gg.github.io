import type { ImageStyle, TextStyle, ViewStyle } from 'react-native';

type RNStyle = ViewStyle & TextStyle & ImageStyle;

/** Выбирает Light/Dark вариант стиля из скомпилированного SCSS-модуля */
export function themed(
  styles: Record<string, RNStyle>,
  isDark: boolean,
  token: string,
): RNStyle {
  return styles[`${token}${isDark ? 'Dark' : 'Light'}`];
}
