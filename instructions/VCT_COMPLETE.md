# VCT (Virtual Cable Test) - Руководство по реализации

## Дата: 2024-12-05

## Обзор

**VCT (Virtual Cable Test)** — инструмент для диагностики кабельных соединений Ethernet портов. Позволяет проверить целостность кабеля, определить тип проблемы (обрыв, короткое замыкание) и измерить длину кабеля.

---

## Структура компонента

### Основной компонент
**Путь:** `src/components/sections/VCT.jsx`

### Функциональность
1. **Выбор порта** для тестирования из списка доступных Ethernet портов
2. **Запуск теста** кабельного соединения
3. **Отображение результатов:**
   - Общий статус (ОК / Проблемы / Порт выключен)
   - Детальная информация по каждой паре проводов
   - Длина кабеля (если определена)
4. **Доступ только для администратора**

---

## API Эндпоинт

### GET /get-vct-status

**Метод:** GET  
**Доступ:** admin  
**Content-Type:** application/json

**Важно:** Этот эндпоинт использует нестандартное сочетание метода GET с JSON телом запроса. Браузерный `fetch()` API игнорирует body в GET запросах, поэтому используется XMLHttpRequest.

#### Запрос

Тело запроса:
```json
{
  "port": "ge1"
}
```

#### Ответ (порт включен, кабель подключен)

```json
{
  "cable": [
    "[ A: pins 1-2 ] OK : length = 12m",
    "[ B: pins 3-6 ] OK : length = 12m"
  ]
}
```

#### Ответ (порт выключен)

```json
{
  "cable": ["port is off"]
}
```

#### Формат данных

Каждая строка в массиве `cable` описывает состояние одной пары проводов:

- **Пара (A, B, C, D)** — идентификатор пары проводов
- **pins X-Y** — номера контактов в разъеме RJ-45
- **Статус:**
  - `OK` — пара в норме
  - `SHORT` — короткое замыкание
  - `OPEN` — обрыв
- **length = Xm** — длина кабеля в метрах (опционально)

---

## Интеграция

### 1. API сервис

**Файл:** `src/services/api.js`

```javascript
// VCT (Virtual Cable Test)
// Uses XMLHttpRequest because GET with body is non-standard
getVctStatus: (port) => {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', `${API_BASE_URL}/get-vct-status`, true);
    xhr.setRequestHeader('Content-Type', 'application/json');
    
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.responseText));
        } catch (e) {
          reject(new Error('Failed to parse response'));
        }
      } else {
        reject(new Error(`HTTP ${xhr.status}`));
      }
    };
    
    xhr.onerror = () => reject(new Error('Network error'));
    xhr.send(JSON.stringify({ port }));
  });
},
```

### 2. Dashboard

**Файл:** `src/components/sections/Dashboard.jsx`

```javascript
import VCT from './VCT.jsx';

// В меню
const statisticsMenuItems = [
  // ...
  { id: 'vct', label: 'vct' },
  // ...
];

// В рендере
{activeTab === 'vct' && <VCT user={user} />}
```

### 3. Mock сервер

**Файл:** `src/mock/server.js`

```javascript
register('get', 'get-vct-status', 'admin', (req, res) => {
  const port = requestData(req).port;
  return res.json({ 
    cable: portByName(port)?.state 
      ? ['[ A: pins 1-2 ] OK : length = 12m', '[ B: pins 3-6 ] OK : length = 12m'] 
      : ['port is off'] 
  });
});
```

---

## UI компоненты

### Выбор порта

```jsx
<select
  id="vct-port-select"
  value={selectedPort}
  onChange={(e) => setSelectedPort(e.target.value)}
>
  <option value="">-- Выберите порт --</option>
  {availablePorts.map((port) => (
    <option key={port} value={port}>{port}</option>
  ))}
</select>
```

### Кнопки управления

```jsx
<button onClick={handleRunTest} disabled={!selectedPort || loading}>
  {loading ? 'Тестирование...' : 'Запустить тест'}
</button>

<button onClick={handleClearResults} disabled={loading}>
  Очистить результаты
</button>
```

### Отображение результатов

#### Общий статус

```jsx
<div className={`vct-status vct-status-${parsed.status}`}>
  <strong>Общий статус:</strong>{' '}
  {parsed.status === 'ok' ? '✓ ОК' : '⚠ Обнаружены проблемы'}
</div>
```

#### Таблица пар

```jsx
<table className="vct-pairs-table">
  <thead>
    <tr>
      <th>Пара</th>
      <th>Контакты</th>
      <th>Статус</th>
      <th>Длина кабеля</th>
    </tr>
  </thead>
  <tbody>
    {parsed.pairs.map((pair) => (
      <tr key={pair.pair} className={pair.status === 'OK' ? 'pair-ok' : 'pair-issue'}>
        <td>{pair.pair}</td>
        <td>pins {pair.pins}</td>
        <td>
          <span className={`status-badge status-${pair.status.toLowerCase()}`}>
            {pair.status === 'OK' ? '✓ ' : '⚠ '}
            {pair.status}
          </span>
        </td>
        <td>{pair.length ? `${pair.length} м` : '—'}</td>
      </tr>
    ))}
  </tbody>
</table>
```

---

## Стили

**Файл:** `src/styles/main.styl`

### Основные классы:

- `.vct-section` — контейнер раздела
- `.vct-controls` — панель управления (выбор порта + кнопки)
- `.vct-port-select` — блок выбора порта
- `.vct-actions` — контейнер кнопок
- `.vct-results` — контейнер результатов
- `.vct-status` — статус теста с вариантами:
  - `.vct-status-ok` — все в порядке (зеленый)
  - `.vct-status-issue` — проблемы (оранжевый)
  - `.vct-status-off` — порт выключен (серый)
- `.vct-pairs-table` — таблица с парами проводов
- `.status-badge` — бейдж статуса
- `.vct-raw-data` — сворачиваемый блок с необработанными данными

---

## Парсинг результатов

### Функция parseTestResult

```javascript
const parseTestResult = (cableInfo) => {
  if (!Array.isArray(cableInfo) || cableInfo.length === 0) {
    return { status: 'unknown', pairs: [] };
  }

  if (cableInfo[0] === 'port is off') {
    return { status: 'off', pairs: [] };
  }

  const pairs = cableInfo.map((line) => {
    const match = line.match(/\[\s*([A-Z]):\s*pins\s+([\d-]+)\s*\]\s*(\w+)(?:\s*:\s*length\s*=\s*([\d.]+)m)?/i);
    if (match) {
      const [, pair, pins, status, length] = match;
      return {
        pair,
        pins,
        status: status.toUpperCase(),
        length: length ? parseFloat(length) : null
      };
    }
    return null;
  }).filter(Boolean);

  const allOk = pairs.every((pair) => pair.status === 'OK');
  return {
    status: allOk ? 'ok' : 'issue',
    pairs
  };
};
```

---

## Логика работы

### 1. Инициализация

```javascript
const [selectedPort, setSelectedPort] = useState('');
const [testResult, setTestResult] = useState(null);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);
const isAdmin = user?.['admin-privilege'];
```

### 2. Запуск теста

```javascript
const handleRunTest = async () => {
  if (!selectedPort) {
    setError('Выберите порт для тестирования');
    return;
  }

  setLoading(true);
  setError(null);
  setTestResult(null);

  try {
    const response = await api.getVctStatus(selectedPort);
    setTestResult({
      port: selectedPort,
      cable: response.cable || [],
      timestamp: new Date()
    });
  } catch (err) {
    console.error('VCT test failed:', err);
    setError('Не удалось выполнить тест кабеля.');
  } finally {
    setLoading(false);
  }
};
```

### 3. Очистка результатов

```javascript
const handleClearResults = () => {
  setTestResult(null);
  setError(null);
};
```

---

## Тестирование

### HTML тест-файл

**Путь:** `instructions/api-docs/test-vct-api.html`

Страница для проверки API VCT включает:
- Выбор порта
- Кнопку запуска теста
- Визуализацию результатов
- Парсинг и отображение статуса каждой пары
- Автоматический запуск теста при загрузке

**URL для тестирования:**  
`http://localhost:3000/instructions/api-docs/test-vct-api.html`

---

## Возможные сценарии

### 1. Успешный тест (кабель в норме)

```json
{
  "cable": [
    "[ A: pins 1-2 ] OK : length = 15m",
    "[ B: pins 3-6 ] OK : length = 15m"
  ]
}
```

**Результат:** ✓ Все пары в норме, длина 15 метров

### 2. Обнаружен обрыв

```json
{
  "cable": [
    "[ A: pins 1-2 ] OPEN : length = 8m",
    "[ B: pins 3-6 ] OK : length = 15m"
  ]
}
```

**Результат:** ⚠ Обрыв в паре A на расстоянии ~8 метров

### 3. Короткое замыкание

```json
{
  "cable": [
    "[ A: pins 1-2 ] SHORT : length = 2m",
    "[ B: pins 3-6 ] SHORT : length = 2m"
  ]
}
```

**Результат:** ⚠ Короткое замыкание в начале кабеля

### 4. Порт выключен

```json
{
  "cable": ["port is off"]
}
```

**Результат:** Порт выключен. Включите порт для проведения теста.

---

## Особенности реализации

### Доступность

- **Только для администратора:** Обычные пользователи видят сообщение о необходимости прав администратора
- **Проверка:** `const isAdmin = user?.['admin-privilege'];`

### Доступные порты

Тест поддерживается только для Ethernet портов (ge1-ge16):

```javascript
const availablePorts = [
  'ge1', 'ge2', 'ge3', 'ge4', 'ge5', 'ge6', 'ge7', 'ge8',
  'ge9', 'ge10', 'ge11', 'ge12', 'ge13', 'ge14', 'ge15', 'ge16'
];
```

### Состояние загрузки

Во время теста кнопки блокируются:

```javascript
disabled={!selectedPort || loading}
```

---

## Следующие шаги

1. ✅ Компонент VCT создан
2. ✅ API метод добавлен
3. ✅ Интеграция в Dashboard
4. ✅ Стили добавлены
5. ✅ HTML тестовая страница создана
6. ⏳ Раздел "SFP Parameters" (следующий)

---

## Итоги

Раздел VCT полностью реализован и готов к использованию. Компонент позволяет администратору проводить диагностику кабелей для Ethernet портов, определять длину и выявлять проблемы (обрыв, короткое замыкание). UI интуитивно понятен, результаты отображаются в виде таблицы с визуальными индикаторами.

**Доступ:** http://localhost:3000/ → Статистика → vct (требуется войти как admin)
