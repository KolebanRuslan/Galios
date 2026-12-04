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

const STATISTICS_MENU_MODELS = {
  monitors: new Set(['EFL33', 'EFL33S']),
  'dslports-show': DSLPORT_MODELS,
  'dslports-stat': DSLPORT_MODELS,
  'sfp-parameters': new Set(['EF70', 'EF70S', 'EF70P', 'EF70T', 'EFN70S', 'EFN70T', 'EFN70', 'EFN70P', 'ECN32', 'ECN032', 'EFN50', 'EFN50K']),
};

export const supportsStatisticsMenuItem = (itemId, deviceModel) => {
  const supportedModels = STATISTICS_MENU_MODELS[itemId];
  return !supportedModels || supportedModels.has(String(deviceModel || '').trim().toUpperCase());
};
