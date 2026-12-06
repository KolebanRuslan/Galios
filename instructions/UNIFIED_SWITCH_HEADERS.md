# Унифицированные заголовки Switch

## Описание изменений

Приведены к единому стилю заголовки групп Switch в разделах:
- **Ports stat** (Статистика портов)
- **Monitors** (Мониторинг портов)
- **Параметры SFP**

## Единый стиль заголовков Switch

Все заголовки Switch теперь имеют одинаковое оформление:

### Визуальные характеристики
- **Размер шрифта**: 20px
- **Вес шрифта**: 600 (semi-bold)
- **Цвет текста**: #2c3e50 (темно-синий)
- **Нижняя граница**: 2px solid #e0e0e0 (серая линия)
- **Отступ снизу**: 20px
- **Отступ до границы**: 10px (padding-bottom)

### CSS стили

#### .monitors-switch-header
```stylus
.monitors-switch-header
  display flex
  align-items center
  justify-content space-between
  gap $spacing-md
  margin-bottom 20px
  padding-bottom 10px
  border-bottom 2px solid #e0e0e0

.monitors-switch__title
  margin 0
  font-size 20px
  font-weight 600
  color #2c3e50
```

#### .ports-stat-switch-header
```stylus
.ports-stat-switch-header
  display flex
  align-items center
  justify-content space-between
  margin-bottom 20px
  padding-bottom 10px
  border-bottom 2px solid #e0e0e0
  gap $spacing-md
  h3
    margin 0
    font-size 20px
    color #2c3e50
    font-weight 600
```

#### .sfp-switch-header
```stylus
.sfp-switch-header
  display flex
  align-items center
  justify-content space-between
  gap 16px
  margin-bottom 20px
  padding-bottom 10px
  border-bottom 2px solid #e0e0e0

.sfp-switch-header h3
  font-size 20px
  font-weight 600
  color #2c3e50
  margin 0
```

## Файлы изменены

### src/styles/main.styl
- Обновлены стили `.monitors-switch-header` и `.monitors-switch__title` (строки 1239-1250)
- Обновлены стили `.ports-stat-switch-header` (строки 1094-1105)

## Результат

Теперь все три раздела имеют визуально идентичные заголовки Switch, что обеспечивает:
- **Единообразие интерфейса** — пользователь видит одинаковое оформление во всех разделах
- **Улучшенную читаемость** — чёткая визуальная граница между группами
- **Профессиональный вид** — консистентный дизайн всего приложения

## Пример отображения

```
Switch 0
─────────────────────────────────
[Содержимое таблицы]

Switch 1
─────────────────────────────────
[Содержимое таблицы]
```

Где линия под заголовком — это серая граница 2px (#e0e0e0), а сам заголовок отображается крупным полужирным шрифтом тёмно-синего цвета.
