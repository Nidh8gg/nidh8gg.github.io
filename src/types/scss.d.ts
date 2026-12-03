declare module '*.scss' {
  import type { ImageStyle, TextStyle, ViewStyle } from 'react-native';

  type RNStyle = ViewStyle & TextStyle & ImageStyle;
  const styles: Record<string, RNStyle>;
  export default styles;
}

declare module '*.sass' {
  import type { ImageStyle, TextStyle, ViewStyle } from 'react-native';

  type RNStyle = ViewStyle & TextStyle & ImageStyle;
  const styles: Record<string, RNStyle>;
  export default styles;
}
