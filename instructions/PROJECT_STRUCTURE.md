# Структура проекта

## Организация файлов

### Исходный код приложения
```
src/
├── components/          # React компоненты
│   ├── layout/         # Компоненты макета (Header, Footer, Sidebar)
│   └── sections/       # Компоненты разделов (Dashboard, Ports, etc.)
├── config/             # Конфигурационные файлы
├── images/             # Изображения
├── mock/               # Mock сервер для разработки
├── scripts/            # Вспомогательные скрипты и константы
├── services/           # API сервисы
├── styles/             # Стили (Stylus)
├── App.jsx             # Основной компонент приложения
└── main.jsx            # Точка входа
```

### Документация и инструкции
```
instructions/
├── api-docs/           # HTML файлы для тестирования API
│   ├── test-clear-ports-api.html
│   ├── test-dslports-api.html
│   ├── test-dslports-stat-api.html
│   ├── test-monitors-api.html
│   ├── test-traffic-api.html
│   └── test-vct-api.html
├── docs/               # Markdown документация
│   ├── DSLPORTS_SHOW.md
│   ├── DSLPORTS_SHOW_QUICKSTART.md
│   ├── DSLPORTS_STAT.md
│   ├── DSLPORTS_STAT_QUICKSTART.md
│   ├── MONITORS.md
│   ├── MONITORS_QUICKSTART.md
│   └── PORTS_STAT.md
└── *.md                # Руководства и журналы изменений
```

## Правила размещения файлов

### API тестовые HTML файлы
- **Расположение:** `instructions/api-docs/`
- **Шаблон имени:** `test-{endpoint-name}-api.html`
- **Доступ через браузер:** `http://localhost:3000/instructions/api-docs/test-{name}-api.html`

### Markdown документация
- **Расположение:** `instructions/docs/`
- **Типы файлов:**
  - Полная документация: `{FEATURE}.md`
  - Краткие руководства: `{FEATURE}_QUICKSTART.md`

### Руководства и журналы изменений
- **Расположение:** `instructions/`
- **Типы файлов:**
  - Руководства по реализации: `{FEATURE}_IMPLEMENTATION.md`
  - Статусы выполнения: `{FEATURE}_COMPLETE.md`
  - Журналы изменений: `UPDATES_*.md`

## Соглашения

### Компоненты
- Один компонент на файл
- PascalCase для имен файлов и компонентов
- Встроенные стили в `<style>` блоке только для специфичных случаев
- Основные стили в `src/styles/main.styl`

### API тестирование
- Каждый новый эндпоинт должен иметь тестовый HTML файл
- Файл должен содержать примеры запросов и визуализацию ответов
- Размещать в `instructions/api-docs/`

### Документация
- Поддерживать актуальность всех .md файлов при изменениях
- Включать примеры кода и скриншоты где необходимо
- Использовать структурированный формат с заголовками
