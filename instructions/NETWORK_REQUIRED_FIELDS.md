# Network Section: Required Fields Implementation

## Дата обновления
06.12.2024

## Описание изменений

Обновлена логика валидации полей и состояния кнопки "Сохранить" в разделе Network. Добавлена синхронизация имени устройства с шапкой сайта.

### 1. Обязательные и необязательные поля

#### Обязательные поля (отмечены звездочкой `*`):
- **MAC адрес (mac)** — формат: `XX-XX-XX-XX-XX-XX`
- **IP адрес (ip)** — формат: `XXX.XXX.XXX.XXX` (каждый октет 0-255)
- **Маска подсети (ip-mask)** — формат: `XXX.XXX.XXX.XXX`
- **Шлюз (ip-gateway)** — формат: `XXX.XXX.XXX.XXX`
- **MTU (mtu)** — диапазон: 1-1500

#### Необязательные поля:
- **Имя устройства (name)** — до 64 символов
- **SNMP Trap адрес (trap-addr)** — если заполнено, должен быть корректным IP

Все остальные поля (snmp, community, trap, trap-auth, igmp) также обязательны, но имеют дефолтные значения.

### 2. Валидация полей

#### Функция `isValidIp(value, optional)`
```javascript
const isValidIp = (value, optional = false) => {
  if (!value) return optional; // Пустое поле валидно если optional=true
  const parts = value.split('.');
  if (parts.length !== 4) return false;
  return parts.every(part => {
    const num = parseInt(part, 10);
    return !isNaN(num) && num >= 0 && num <= 255 && part === num.toString();
  });
};
```

#### Функция `isValidMtu(value)`
```javascript
const isValidMtu = (value) => {
  if (!value) return false; // Обязательное поле
  const num = parseInt(value, 10);
  return !isNaN(num) && num >= 1 && num <= 1500;
};
```

#### Функция `isFormValid()`
Проверяет все обязательные поля перед активацией кнопки "Сохранить":
```javascript
const isFormValid = () => {
  if (!editedConfig) return false;
  
  const requiredFields = {
    mac: isValidMac(editedConfig.mac),
    ip: isValidIp(editedConfig.ip),
    'ip-mask': isValidIp(editedConfig['ip-mask']),
    'ip-gateway': isValidIp(editedConfig['ip-gateway']),
    mtu: isValidMtu(editedConfig.mtu),
  };
  
  // trap-addr валидируется только если заполнено
  const trapAddrValid = !editedConfig['trap-addr'] || isValidIp(editedConfig['trap-addr'], true);
  
  return Object.values(requiredFields).every(valid => valid) && trapAddrValid;
};
```

### 3. Кнопка "Сохранить"

Кнопка становится активной только когда:
- Все обязательные поля заполнены корректно
- Если `trap-addr` заполнено, оно должно быть валидным IP
- Не происходит процесс сохранения (`saving=false`)

```jsx
<button 
  className="btn-primary" 
  onClick={handleSave}
  disabled={saving || !isFormValid()}
>
  {saving ? 'Сохранение...' : 'Сохранить'}
</button>
```

### 4. Обработка пустых необязательных полей

При сохранении, если необязательные поля не заполнены, отправляются пустые строки:

```javascript
const dataToSave = {
  ...editedConfig,
  'trap-addr': editedConfig['trap-addr'] || '',
  name: editedConfig.name || '',
};
```

### 5. Визуальные изменения

#### Поля с обязательностью отмечены звездочкой:
```jsx
<label>MAC адрес (mac) *</label>
<label>IP адрес (ip) *</label>
<label>Маска подсети (ip-mask) *</label>
<label>Шлюз (ip-gateway) *</label>
<label>MTU (mtu) *</label>
```

#### Удален placeholder из SNMP Trap адрес:
```jsx
<textarea 
  value={editedConfig?.['trap-addr'] || ''} 
  onChange={(e) => handleIpChange('trap-addr', e.target.value)}
  readOnly={!isAdmin}
  rows="2"
  // placeholder удален
/>
```

### 6. Поведение ошибок

#### Обязательные поля:
- Показывают ошибку если пустые или некорректные
- Блокируют кнопку "Сохранить"

#### Необязательные поля:
- **name** — не валидируется
- **trap-addr** — показывает ошибку только если заполнено и некорректно

```jsx
{editedConfig?.['trap-addr'] && !isValidIp(editedConfig?.['trap-addr'], true) && (
  <span className="error-message">Некорректный SNMP Trap адрес</span>
)}
```

## Алгоритм работы

1. При изменении любого поля вызывается `isFormValid()`
2. `isFormValid()` проверяет все обязательные поля
3. Если все проверки пройдены, кнопка "Сохранить" становится активной
4. При клике на "Сохранить" выполняется финальная проверка через `isFormValid()`
5. Если проверка не пройдена, показывается alert
6. Если проверка пройдена, данные отправляются с пустыми строками для необязательных полей

## Файлы изменены

- `src/components/sections/Network.jsx` — обновлены валидаторы, добавлена `isFormValid()`, обновлена кнопка "Сохранить", добавлен callback `onDeviceNameUpdate`
- `src/App.jsx` — добавлена функция `updateDeviceName()` для обновления имени в `deviceInfo`
- `src/components/sections/SectionRenderer.jsx` — передача callback `onDeviceNameUpdate` в компоненты

## Синхронизация имени устройства

### Проблема
После сохранения поля `name` в Network секции, имя устройства не обновлялось в шапке сайта (`.device-name`).

### Решение
Реализован паттерн callback для обновления состояния:

#### 1. App.jsx
```javascript
const updateDeviceName = (newName) => {
  setDeviceInfo(prev => prev ? { ...prev, name: newName } : prev);
};
```

#### 2. SectionRenderer.jsx
```javascript
function SectionRenderer({ sectionId, deviceInfo, user, onDeviceNameUpdate }) {
  return (
    <div className="section-container">
      <SectionComponent 
        deviceInfo={deviceInfo} 
        user={user} 
        onDeviceNameUpdate={onDeviceNameUpdate}
      />
    </div>
  );
}
```

#### 3. Network.jsx
```javascript
function Network({ user, onDeviceNameUpdate }) {
  const handleSave = async () => {
    // ... сохранение данных ...
    
    // Обновляем имя устройства в шапке
    if (onDeviceNameUpdate) {
      const displayName = dataToSave.name && dataToSave.name.toLowerCase() !== 'noname' 
        ? dataToSave.name 
        : '';
      onDeviceNameUpdate(displayName);
    }
    
    alert('Сетевая конфигурация успешно сохранена');
  };
}
```

### Логика обработки имени
- Если `name` не заполнено или равно `"noname"` (регистронезависимо), в шапке отображается пустая строка
- В остальных случаях отображается введенное имя
- Обновление происходит сразу после успешного сохранения

## Редирект при изменении IP адреса

### Проблема
При изменении IP адреса устройства, пользователь оставался на старом IP адресе и терял доступ к интерфейсу.

### Решение
После успешного сохранения проверяется изменился ли IP адрес:

```javascript
const handleSave = async () => {
  // Запоминаем старый IP для проверки изменения
  const oldIp = config?.ip;
  const newIp = editedConfig?.ip;
  const ipChanged = oldIp && newIp && oldIp !== newIp;
  
  // ... сохранение данных ...
  
  // Если IP изменился, делаем редирект на новый IP
  if (ipChanged) {
    alert('IP адрес изменен. Выполняется перенаправление на новый адрес...');
    
    // Определяем протокол и порт из текущего URL
    const currentUrl = new URL(window.location.href);
    const protocol = currentUrl.protocol; // http: или https:
    const port = currentUrl.port; // текущий порт если есть
    
    // Формируем новый URL с новым IP
    const newUrl = port 
      ? `${protocol}//${newIp}:${port}${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`
      : `${protocol}//${newIp}${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`;
    
    // Небольшая задержка перед редиректом (2 секунды)
    setTimeout(() => {
      window.location.href = newUrl;
    }, 2000);
  } else {
    alert('Сетевая конфигурация успешно сохранена');
  }
};
```

### Логика редиректа
1. **Проверка изменения IP**: Сравнивается старый (`config.ip`) и новый (`editedConfig.ip`) IP адрес
2. **Уведомление**: Показывается alert с информацией о редиректе
3. **Формирование нового URL**:
   - Сохраняется текущий протокол (http/https)
   - Сохраняется текущий порт (если есть)
   - Сохраняется path, query и hash
   - Заменяется только hostname на новый IP
4. **Задержка**: 2 секунды перед редиректом (чтобы пользователь увидел сообщение)
5. **Редирект**: `window.location.href = newUrl`

### Примеры редиректа
- Текущий URL: `http://192.168.1.100:3000/network`
- Новый IP: `192.168.1.200`
- Результат: `http://192.168.1.200:3000/network`

или

- Текущий URL: `https://10.0.0.50/network?tab=settings`
- Новый IP: `10.0.0.51`
- Результат: `https://10.0.0.51/network?tab=settings`

## Проверка

Для проверки функциональности:

1. **Обязательные поля пустые** → кнопка "Сохранить" неактивна
2. **Обязательные поля заполнены корректно** → кнопка "Сохранить" активна
3. **trap-addr пустое** → не блокирует сохранение
4. **trap-addr некорректное** → блокирует сохранение и показывает ошибку
5. **name пустое** → не блокирует сохранение
6. **MTU пустое** → блокирует сохранение (обязательное поле)
7. **При сохранении пустые name и trap-addr** → отправляются как пустые строки `""`

## Итоги

Реализована полная валидация обязательных полей с динамической активацией кнопки "Сохранить". Пользователь видит четкие индикаторы обязательных полей (звездочки) и получает обратную связь через состояние кнопки и сообщения об ошибках.
