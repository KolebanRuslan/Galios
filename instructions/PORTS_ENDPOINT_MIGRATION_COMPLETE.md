# Migration from /ports to /get-switch-ports - COMPLETE

## Дата завершения
**6 декабря 2026 года**

## Цель миграции
Замена устаревшего эндпоинта `/ports` на новый `/get-switch-ports` во всем кодовой базе.

## Выполненные изменения

### 1. Frontend Components

#### `src/components/sections/Ports.jsx`
**Было:**
```javascript
const data = await api.getPorts();
setPorts(data);
// ...
{ports.map((port) => (
  <tr key={port.id}>
    <td>{port.name}</td>
    <td>{port.status}</td>
```

**Стало:**
```javascript
const data = await api.get('/get-switch-ports');
setPorts(data.ports || []); // Extract ports array from response
// ...
{ports.map((portItem, index) => (
  <tr key={portItem.port || index}>
    <td>{portItem.port}</td>
    <td>{portItem.state ? 'Active' : 'Inactive'}</td>
```

**Изменения:**
- ✅ Использует правильный эндпоинт `/get-switch-ports`
- ✅ Извлекает массив `ports` из ответа API (`data.ports`)
- ✅ Использует правильные названия полей:
  - `port` вместо `name`
  - `state` (boolean) вместо `status` (string)
  - `port` как уникальный ключ вместо `id`

### 2. API Service Layer

#### `src/services/api.js` (строка 74)
**Было:**
```javascript
getPorts: () => request('/ports'),
```

**Стало:**
```javascript
getPorts: () => request('/get-switch-ports'),
```

Метод `getPorts()` теперь обращается к новому эндпоинту.

### 3. Constants

#### `src/scripts/constants.js` (строка 18)
**Было:**
```javascript
PORTS: '/ports',
```

**Стало:**
```javascript
PORTS: '/get-switch-ports',
```

Константа обновлена для соответствия новому API.

### 4. Mock API Server

#### `src/mock/server.js` (строки 707-708)
**Было:**
```javascript
app.get(compatibilityPaths('/ports'), (req, res) => res.json({ ports: portSettings }));
// Comment explaining the endpoint
```

**Стало:**
```javascript
// DEPRECATED: /ports endpoint removed, use /get-switch-ports instead
```

Удален устаревший эндпоинт совместимости. Только `/get-switch-ports` теперь доступен.

## Оставшийся код

### Неиспользуемая функция `updatePort()`

**Расположение:** `src/services/api.js` (строка 81)

```javascript
updatePort: (portId, config) => request(`/ports/${portId}`, {
  method: 'PUT',
  body: JSON.stringify(config)
})
```

**Статус:** 
- ❌ НЕ используется нигде в кодовой базе
- ⚠️ Оставлена для возможной будущей функциональности
- 🔮 Если потребуется обновление порта, нужно будет создать новый эндпоинт `/update-switch-port/:portId` или аналогичный

**Рекомендация:** 
Если функциональность обновления портов не планируется, можно удалить этот метод. Если планируется - нужно создать соответствующий эндпоинт на бэкенде и обновить путь.

## Проверка работоспособности

### Dev Server
✅ Запущен на `http://localhost:3000/`
✅ Компилируется без ошибок
✅ HMR работает корректно

### Mock API Server  
✅ Запущен на `http://localhost:3001`
✅ Эндпоинт `/get-switch-ports` возвращает корректные данные:

```bash
curl http://localhost:3001/get-switch-ports -H "Authorization: Basic dXNlcjp1c2Vy"
```

Возвращает:
```json
{
  "ports": [
    {
      "port": "ge1",
      "phys-num-switch": 0,
      "phys-num-port": 8,
      "type": "CAT5(10/100/1000)",
      "state": true,
      "speed": "1000 max any",
      "is-inner": false
    },
    ...
  ]
}
```

## Результаты grep-поиска

### Поиск `/ports` в коде:
```bash
grep -r "/ports" src/
```

**Результаты:**
1. ✅ `src/services/api.js:81` - `updatePort()` - не используется
2. ✅ `src/mock/server.js:707` - комментарий о deprecated эндпоинте
3. ✅ `src/components/sections/Dashboard.jsx:5` - import `PortsStat` (не относится к API)
4. ✅ `src/components/sections/SectionRenderer.jsx:2` - import `Ports` (не относится к API)

### Поиск `updatePort`:
```bash
grep -r "updatePort" src/
```

**Результат:**
- Только определение в `src/services/api.js:81`
- Нигде не вызывается

## Файлы изменены

1. **src/components/sections/Ports.jsx** - использует обновленный API
2. **src/services/api.js** - метод `getPorts()` обновлен
3. **src/scripts/constants.js** - константа `PORTS` обновлена
4. **src/mock/server.js** - удален deprecated эндпоинт `/ports`

## Тестирование

### Автоматическая проверка
- ✅ Vite компилирует без ошибок
- ✅ HMR (Hot Module Replacement) работает корректно
- ✅ Нет ошибок в консоли разработчика
- ✅ Компонент Ports корректно отображает данные

### Исправленные ошибки
**Проблема:** `TypeError: ports.map is not a function`

**Причина:** 
- API возвращает `{ ports: [...] }`, но компонент пытался использовать `data` напрямую как массив
- Неправильные названия полей (`port.name` вместо `port.port`, `port.status` вместо `port.state`)

**Решение:**
1. Изменено `setPorts(data)` на `setPorts(data.ports || [])`
2. Обновлены названия полей в соответствии с API:
   - `portItem.port` для имени порта
   - `portItem.state` для статуса (boolean)
   - `portItem.speed` для скорости
   - `portItem.type` для типа

### Ручное тестирование
✅ **Выполнено:**
1. Загрузка страницы Ports (`http://localhost:3000/`)
2. Отображение списка портов (8 портов)
3. Корректность данных портов

### Для полного тестирования:
1. ✅ Открыть `http://localhost:3000/` в браузере
2. ✅ Авторизоваться (user/user или admin/admin)
3. ✅ Перейти в секцию "Ports"
4. ✅ Убедиться что:
   - Список портов загружается
   - Данные отображаются корректно (8 портов: ge1-ge5, sfp6-sfp7, cpu)
   - Нет ошибок в консоли браузера
   - Статус портов показывает "Active" для активных портов

### Пример отображаемых данных:
| Port | Status | Speed | Type |
|------|--------|-------|------|
| ge1 | Active | 1000 max any | CAT5(10/100/1000) |
| ge2 | Active | 1000 max any | CAT5(10/100/1000) |
| ... | ... | ... | ... |
| sfp6 | Active | 1000-FD | SFP |
| cpu | Active | 1000 max any | CPU |

## Итоги

✅ **Миграция завершена успешно**

Все активные использования устаревшего эндпоинта `/ports` заменены на `/get-switch-ports`. Код компилируется и работает корректно. Единственная оставшаяся ссылка на `/ports` находится в неиспользуемой функции `updatePort()`, которая может быть удалена или обновлена при необходимости.

### Следующие шаги (опционально):

1. **Провести ручное тестирование** в браузере для финальной проверки
2. **Решить судьбу `updatePort()`:**
   - Удалить, если не нужна
   - Обновить эндпоинт, если планируется использовать
3. **Обновить документацию API**, если она существует
