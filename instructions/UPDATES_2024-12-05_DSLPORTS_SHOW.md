# Обновления проекта — 2024-12-05 (DSL Ports Show)

## Дата: 5 декабря 2024

## Реализованный раздел

### DSL Ports Show (`dslports-show`)

Добавлен новый раздел для отображения детальной информации о состоянии DSL портов на устройствах с поддержкой DSL.

## Новые файлы

### Компоненты
- `src/components/sections/DslportsShow.jsx` — компонент раздела DSL Ports Show

### Документация
- `docs/DSLPORTS_SHOW.md` — подробная документация раздела

### Тестирование
- `test-dslports-api.html` — тестовая страница для проверки API DSL портов

## Изменённые файлы

### API
- `src/services/api.js`
  - Добавлен метод `getDslports()` для получения данных DSL портов

### Mock Server
- `src/mock/server.js`
  - Добавлен endpoint `GET /get-dslports`
  - Добавлена функция генерации mock-данных для DSL портов
  - Создано 8 виртуальных DSL портов с динамическими данными

### Компоненты
- `src/components/sections/SectionRenderer.jsx`
  - Добавлен импорт компонента `DslportsShow`
  - Зарегистрирован раздел `dslports-show` в маппинге компонентов

### Стили
- `src/styles/main.styl`
  - Добавлены стили для раздела DSL Ports Show:
    - `.dslports-show-section` — основной контейнер
    - `.dslports-show-table` — таблица с двухуровневым заголовком
    - `.dslports-status-badge` — бейджи статусов (up/down/train/idle)
    - `.dslports-quality-*` — цветовая индикация качества линии
    - `.dslports-show-info` — блок с описанием параметров

## Функциональность

### Основные возможности

1. **Просмотр статуса DSL портов**
   - Операционный статус (up/down/train/idle)
   - Административный статус (enabled/disabled)
   - Используемый профиль линии (ADSL2plus, VDSL2-17a, VDSL2-30a, SHDSL)

2. **Мониторинг скорости передачи**
   - Текущая скорость upstream и downstream
   - Максимальная скорость upstream и downstream
   - Автоматическое форматирование (Кбит/с / Мбит/с)

3. **Контроль качества линии**
   - SNR (Signal-to-Noise Ratio) с цветовой индикацией
   - Attenuation (затухание сигнала) с цветовой индикацией
   - Output Power (выходная мощность передатчика)

4. **Отслеживание ошибок**
   - ES (Errored Seconds)
   - SES (Severely Errored Seconds)
   - UAS (Unavailable Seconds)
   - CRC (ошибки контрольной суммы)
   - FEC (исправленные ошибки Forward Error Correction)

### Визуальные особенности

- **Двухуровневый заголовок таблицы** для группировки столбцов по категориям
- **Цветовые бейджи статусов**:
  - up — зелёный
  - down — красный
  - train — жёлтый
  - idle — серый
- **Цветовая индикация качества**:
  - SNR: > 20 дБ (хорошо), 10-20 дБ (удовлетворительно), < 10 дБ (плохо)
  - Attn: < 20 дБ (хорошо), 20-40 дБ (удовлетворительно), > 40 дБ (плохо)
- **Моноширинный шрифт** для числовых значений скоростей
- **Горизонтальная прокрутка** для широкой таблицы

### Технические детали

- **Автообновление:** каждые 3 секунды
- **Минимальная ширина таблицы:** 1600px
- **Поддержка форматирования:** числа с разделителями тысяч
- **Обработка ошибок:** показ сообщений при сбоях загрузки
- **Состояния загрузки:** индикатор загрузки при первом запросе

## API Endpoint

### GET /get-dslports

**Доступ:** user  
**Формат ответа:**

```json
{
  "ports": [
    {
      "port": "dsl1",
      "oper-stat": "up",
      "admin-stat": "enabled",
      "line-profile": "VDSL2-17a",
      "us-rate": 12800,
      "ds-rate": 65536,
      "us-max": 20480,
      "ds-max": 102400,
      "snr": 25,
      "attn": 15,
      "output-power": 12,
      "es": 45,
      "ses": 2,
      "uas": 1,
      "crc": 23,
      "fec": 150
    }
  ]
}
```

## Поддерживаемые модели устройств

Раздел доступен для моделей с DSL портами (список определён в `src/scripts/constants.js`):
- EF16S, EF33, EF383, EFN022, EF012, EFN022P, EFN022P30
- EFN042, EFN042P, EFN042P30, EFN042P302
- EFN062, EFN062P, EFN062P30, EFN062P302, EFN062P304
- EFN082, EFN082P, EFN082P302, EFN082P304, EFN082P306, EFN082P30, EFN082P4
- EF52, EF52S, EF52P, EFN52, EFN52T, EFN52P, EFN52S
- EFN50, EFN50K
- EF70, EF70S, EF70P, EF70T
- EFN70S, EFN70T, EFN70, EFN70P
- EFL33, EFL33S, EFN33, EFC2242

## Тестирование

1. Запустите dev server: `npm run dev`
2. Запустите mock API: `npm run mock`
3. Откройте `http://localhost:3000`
4. Перейдите в раздел "Statistics" → "Dslports show"
5. Или используйте тестовую страницу: `http://localhost:3000/test-dslports-api.html`

## Следующие шаги

Следующий раздел для реализации:
- **Dslports stat** — статистика DSL портов (аналогично Ports stat)
- **vct** — Virtual Cable Test для диагностики кабелей
- **SFP parameters** — параметры SFP модулей

## Статус проекта

✅ Dashboard (Statistics)  
✅ Monitors  
✅ Ports Stat  
✅ **DSL Ports Show** (новый)  
⏳ DSL Ports Stat  
⏳ VCT  
⏳ SFP Parameters

---

**Автор:** Harvi Code  
**Дата:** 5 декабря 2024
