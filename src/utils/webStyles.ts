import { Platform } from 'react-native';
import { ThemeColors } from '../constants/theme';

const STYLE_ELEMENT_ID = 'tool-web-polish';
const VIEWPORT_CONTENT =
  'width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover';

/** Применяет базовые веб-стили и синхронизирует цвет страницы с темой */
export function syncWebTheme(colors: ThemeColors): void {
  if (Platform.OS !== 'web' || typeof document === 'undefined') {
    return;
  }

  const isDark = colors.mode === 'dark';
  const root = document.documentElement;
  root.style.colorScheme = isDark ? 'dark' : 'light';
  root.style.backgroundColor = colors.webOuterBg;

  if (document.body) {
    document.body.style.backgroundColor = colors.webOuterBg;
  }

  const metaViewport = document.querySelector('meta[name="viewport"]');
  if (metaViewport) {
    metaViewport.setAttribute('content', VIEWPORT_CONTENT);
  }

  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute(
      'content',
      isDark ? colors.surface : colors.primary,
    );
  }

  if (!document.getElementById(STYLE_ELEMENT_ID)) {
    const style = document.createElement('style');
    style.id = STYLE_ELEMENT_ID;
    style.textContent = `
      html, body {
        height: 100%;
        height: 100dvh;
        max-height: 100dvh;
        margin: 0;
        padding: 0;
        overflow: hidden;
        overscroll-behavior: none;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
      }
      #root {
        display: flex;
        flex-direction: column;
        width: 100%;
        height: 100%;
        height: 100dvh;
        max-height: 100dvh;
        min-height: 0;
        overflow: hidden;
      }
      input:focus, textarea:focus {
        outline: none;
      }
      [role="button"], [role="tab"] {
        cursor: pointer;
      }
    `;
    document.head.appendChild(style);
  }
}
