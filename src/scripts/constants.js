// Константы приложения

export const DEVICE_TYPES = {
  TYPE_A: 'DeviceTypeA',
  TYPE_B: 'DeviceTypeB',
  TYPE_C: 'DeviceTypeC',
};

export const PORT_STATES = {
  CONNECTED: 'connected',
  DISCONNECTED: 'disconnected',
  ERROR: 'error',
};

export const API_ENDPOINTS = {
  LOGIN: '/login',
  DEVICE_INFO: '/device/info',
  PORTS: '/ports',
  NETWORK: '/network',
  SETTINGS: '/settings',
};

export const COLORS = {
  PRIMARY: '#0066cc',
  SUCCESS: '#28a745',
  WARNING: '#ffc107',
  DANGER: '#dc3545',
  INFO: '#17a2b8',
};

const DSLPORT_MODELS = new Set([
  'EF16S', 'EF33', 'EF383', 'EFN022', 'EF012', 'EFN022P', 'EFN022P30', 'EFN042', 'EFN042P', 'EFN042P30',
  'EFN042P302', 'EFN062', 'EFN062P', 'EFN062P30', 'EFN062P302', 'EFN062P304', 'EFN082', 'EFN082P',
  'EFN082P302', 'EFN082P304', 'EFN082P306', 'EFN082P30', 'EFN082P4', 'EF52', 'EF52S', 'EF52P', 'EFN52',
  'EFN52T', 'EFN52P', 'EFN52S', 'EFN50', 'EFN50K', 'EF70', 'EF70S', 'EF70P', 'EF70T', 'EFN70S', 'EFN70T',
  'EFN70', 'EFN70P', 'EFL33', 'EFL33S', 'EFN33', 'EFC2242',
]);

// Создаём список для исключения из DSL (все модели кроме EFN52)
const DSLPORT_EXCLUDED_MODELS = new Set(
  Array.from(DSLPORT_MODELS).filter(model => model !== 'EFN52')
);

// Модели, для которых пункты меню НЕ доступны (исключения)
const STATISTICS_MENU_EXCLUDED_MODELS = {
  monitors: new Set(['EFL33', 'EFL33S']),
  'dslports-show': DSLPORT_EXCLUDED_MODELS,
  'dslports-stat': DSLPORT_EXCLUDED_MODELS,
};

// Модели, для которых пункты меню доступны (белый список)
const STATISTICS_MENU_MODELS = {
  'sfp': new Set(['EF70', 'EF70S', 'EF70P', 'EF70T', 'EFN70S', 'EFN70T', 'EFN70', 'EFN70P', 'ECN32', 'ECN032', 'EFN50', 'EFN50K', 'EFN52']),
  'sfp-parameters': new Set(['EF70', 'EF70S', 'EF70P', 'EF70T', 'EFN70S', 'EFN70T', 'EFN70', 'EFN70P', 'ECN32', 'ECN032', 'EFN50', 'EFN50K', 'EFN52']),
};

export const supportsStatisticsMenuItem = (itemId, deviceModel) => {
  const normalizedModel = String(deviceModel || '').trim().toUpperCase();
  
  // Проверяем исключения (чёрный список)
  const excludedModels = STATISTICS_MENU_EXCLUDED_MODELS[itemId];
  if (excludedModels && excludedModels.has(normalizedModel)) {
    return false;
  }
  
  // Проверяем белый список (если есть)
  const supportedModels = STATISTICS_MENU_MODELS[itemId];
  return !supportedModels || supportedModels.has(normalizedModel);
};
