const deviceMenu = [
  { id: 'statistics', label: 'Статистика' },
  { id: 'network', label: 'Сеть' },
  { id: 'network-ports', label: 'Сетевые порты' },
  { id: 'switches', label: 'Свитчи' },
  { id: 'poe-monitor', label: 'POE (PSE) и монитор устройства' },
  { id: 'redundancy-stp', label: 'Кольца/Резервирование/STP' },
  { id: 'sensors-signals', label: 'Датчики/Сигналы' },
  { id: 'power', label: 'Питание' },
  { id: 'service', label: 'Сервис' },
  { id: 'users', label: 'Пользователи', requiresAdminPrivilege: true },
];

// Набор разделов одинаков для поддерживаемых типов устройств на текущем этапе.
export const menuConfig = {
  DeviceTypeA: deviceMenu,
  DeviceTypeB: deviceMenu,
  DeviceTypeC: deviceMenu,
};
