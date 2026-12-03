# TooL — кроссплатформенное приложение для управления задачами (iOS, Android, Web)

Кроссплатформенное приложение для управления списком повседневных задач на базе **React Native (Expo SDK 58)**, **TypeScript** и **SCSS**, настроенное для запуска в **Expo Go (iOS / Android)**, сборки в **EAS** и публикации веб-версии на **GitHub Pages** (`https://nidh8gg.github.io/`).

## Основные возможности

- Создание, редактирование и удаление задач (название, описание, категория, приоритет, срок выполнения)
- Переключение статуса выполнения задачи в одно касание / клик
- Быстрое удаление задачи кнопкой на карточке или свайпом влево (жесты `react-native-gesture-handler`)
- Управление категориями (предустановленные «Личное», «Учеба», «Работа», «Покупки» и создание пользовательских)
- Фильтрация по статусу («Все», «Активные», «Выполненные»), категории и приоритету
- Сортировка по дате создания, сроку выполнения и приоритету
- Мгновенный поиск по названию и описанию без учета регистра
- Сводная статистика продуктивности и распределение задач по категориям
- Светлая и темная темы оформления с синхронизацией палитры браузера и общими SCSS-токенами (`_themes.scss`)
- Автономная работа с локальным хранением данных (`AsyncStorage` на iOS/Android и `localStorage` в Web)
- Веб-роутинг (`/`, `/categories`, `/stats`, `/task`), deep linking (`tool://`) и поддержка обновления страниц через `404.html`

## Веб-приложение (iOS, Android, Web)

https://nidh8gg.github.io/

## Локальный запуск (iOS, Android, Web)

```bash
npm ci
npm start            # запуск Metro (QR-код для Expo Go на iOS и Android)
npm run tunnel       # запуск через Expo tunnel (удобно с Windows для iPhone)
npm run web          # запуск dev-сервера Expo Web
npm run build:web    # статическая сборка в dist/ с 100dvh, .nojekyll и 404.html
npm run build:native # проверка экспорта бандлов для iOS и Android
npm run preview:web  # локальный предпросмотр собранного сайта (http://127.0.0.1:4173)
npm run doctor       # проверка конфигурации и совместимости Expo
npm run typecheck    # проверка типов TypeScript
npm test             # запуск модульных тестов
```

## Структура проекта

```text
.github/workflows/deploy.yml  # CI/CD публикация на GitHub Pages
eas.json                      # Профили EAS Build и каналы EAS Update
metro.config.js               # Настройка Metro + react-native-sass-transformer
metro.scss-transformer.js     # Единая обработка .scss/.sass для iOS, Android и Web
public/.nojekyll              # Отключение Jekyll при статическом хостинге
scripts/                      # Скрипты подготовки dist/ (404.html, .nojekyll) и предпросмотра
src/
├── components/   # Переиспользуемые UI-компоненты и их .scss стили
├── constants/    # Темы оформления, базовые категории, константы
├── hooks/        # Пользовательские хуки (useTasks, useCategories, useTheme)
├── navigation/   # Навигация (Bottom Tabs + Stack) и AppNavigator.scss
├── screens/      # Экраны приложения и их .scss стили
├── services/     # Слой работы с AsyncStorage (storageService.ts)
├── store/        # Контекст и редьюсер состояния (TasksContext, tasksReducer)
├── styles/       # Общие SCSS-файлы (_variables.scss, _mixins.scss, _themes.scss)
├── types/        # TypeScript-интерфейсы и декларации *.scss (scss.d.ts)
└── utils/        # Вспомогательные функции фильтрации, сортировки, дат, тем и веб-стилей
```
