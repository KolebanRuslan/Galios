// API service layer
const API_BASE = import.meta.env.DEV 
  ? import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:3001'
  : ''; // Production - относительные пути

const request = async (endpoint, options = {}) => {
  const url = `${API_BASE}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error);
    throw error;
  }
};

export const api = {
  // Авторизация
  login: (credentials) => request('/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  logout: () => request('/logout', { method: 'POST' }),

  // Базовые методы для API-разделов
  get: (endpoint) => request(endpoint),
  post: (endpoint, data) => request(endpoint, {
    method: 'POST',
    body: data === undefined ? undefined : JSON.stringify(data),
  }),
  checkConnection: async () => {
    try {
      const response = await fetch(`${API_BASE}/get-version`);
      return response.status === 200;
    } catch {
      return false;
    }
  },

  // Информация об устройстве
  getDeviceInfo: async () => {
    const [version, firmware, network] = await Promise.all([
      request('/get-version'),
      request('/get-firmware-date'),
      request('/get-net'),
    ]);
    const serialNumber = String(firmware['serial-number'] || '')
      .match(/S\/N:\s*(.*)$/i)?.[1]
      ?.trim() || '';
    const name = String(network.name || '').trim();

    return {
      version: version.version || '',
      name: name.toLowerCase() === 'noname' ? '' : name,
      serialNumber,
      firmwareVersion: firmware['firmware-date'] || '',
      type: 'DeviceTypeA',
    };
  },

  // Порты
  getPorts: () => request('/get-switch-ports'),
  getPackageCounts: () => request('/get-package-counts'),
  getPortsStat: () => request('/get-ports-stat'),
  clearPortsStat: (ports) => request('/clear-ports-stat', {
    method: 'POST',
    body: JSON.stringify({ ports }),
  }),
  updatePort: (portId, config) => request(`/ports/${portId}`, {
    method: 'PUT',
    body: JSON.stringify(config),
  }),

  // Настройки сети
  getNetworkSettings: () => request('/network'),
  updateNetworkSettings: (settings) => request('/network', {
    method: 'PUT',
    body: JSON.stringify(settings),
  }),

  // Общие настройки
  getSettings: () => request('/settings'),
  updateSettings: (settings) => request('/settings', {
    method: 'PUT',
    body: JSON.stringify(settings),
  }),

  // Мониторинг портов
  getMonitorPorts: () => request('/get-monitor-ports'),
  setMonitorIn: (config) => request('/set-mon-in', {
    method: 'POST',
    body: JSON.stringify(config),
  }),
  setMonitorOut: (config) => request('/set-mon-out', {
    method: 'POST',
    body: JSON.stringify(config),
  }),

  // DSL порты
  getDslports: () => request('/get-dslports'),
  getDslportsStat: () => request('/get-dslports-stat'),
  clearDslportsStat: (ports) => request('/clear-dslports-stat', {
    method: 'POST',
    body: JSON.stringify({ ports }),
  }),

  // VCT (Virtual Cable Test)
  // VCT status
  getVctStatus: (port) => request('/get-vct-status', {
    method: 'POST',
    body: JSON.stringify({ port })
  }),

  // SFP statistics
  getSfpStat: () => request('/get-sfp-stat'),
  setWarnSrc: (port, params) => request('/set-warn-src', {
    method: 'POST',
    body: JSON.stringify({ port, ...params }),
  }),

  // Switches
  getSwitches: () => request('/get-switches'),
  setSwitch: (config) => request('/set-switch', {
    method: 'POST',
    body: JSON.stringify(config),
  }),

  // Общий метод для сброса настроек
  setDefault: (params) => request('/set-default', {
    method: 'POST',
    body: JSON.stringify(params),
  }),

  // Настройки сети (полная версия)
  getNet: () => request('/get-net'),
  setNet: (config) => request('/set-net', {
    method: 'POST',
    body: JSON.stringify(config),
  }),
};
