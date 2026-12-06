import { useState, useEffect } from 'react';
import { api } from '../../services/api';

// Справочная информация о сетевых параметрах
const STAT_HELP_CONTENT = `
<p>Верхняя часть страницы сетевых параметров содержит общие настройки. В нижней части расположены настройки протокола SNMP. </p>
<p><strong><u>NAME</u></strong><br> Имя устройства от 1 до 40 символов, в том числе кириллических. Имя, введенное в поле, используется для визуальной идентификации устройства и не влияет на работу коммутатора. Имя отображается над структурной схемой коммутатора вверху страницы.  По умолчанию коммутатору присваивается имя &quot;noname&quot;, которое на основной странице не отображается. </p>
<p><strong><u>MAC</u></strong><br> Физический адрес Ethernet. Адрес должен быть уникальным в пределах локальной сети, куда подключается устройство. </p>
<p><strong><u>IP</u></strong><br> IP адрес устройства. Адрес также может использоваться сервисами шлюзов. </p>
<p><strong><u>Mask</u></strong><br> Маска подсети устройства. Маска также может использоваться сервисами шлюзов. </p>
<p><strong><u>Gateway</u></strong><br> IP адрес маршрутизатора, через который будут передаваться данные в случае, если обмен данными будет производиться с устройством, находящимся в другой IP сети. </p>
<p><strong><u>UDP MTU</u></strong><br> Максимальный размер данных в пакетах протокола UDP, передаваемых в сеть. Параметр команды может иметь значения от 1 до 1460. Размер может быть изменен для учета особенностей работы сетевых устройств (например, уменьшен для сервисов VPN или NAT). </p>
<p><strong><u>TCP MTU</u></strong><br> Максимальный размер данных в пакетах протокола TCP, передаваемых в сеть. Параметр команды может иметь значения от 1 до 1472. Размер может быть изменен для учета особенностей работы сетевых устройств (например, уменьшен для сервисов VPN или NAT). </p>
<p><strong><u>IPMP </u></strong><strong><u>Status</u></strong><br> Включение / выключение протокола IGMP </p>
<p><strong><u>SNMP </u></strong><strong><u>Status</u></strong><br> Включение / выключение протокола SNMP </p>
<p><strong><u>Community</u></strong><br> Строка от 1 до 30 символов, использующаяся для сравнения со строкой community во входящих запросах. Несовпадение этого значения со строкой оценивается как ошибка аутентификации и запрос игнорируется. </p>
<p><strong><u>Trap </u></strong><strong><u>status</u></strong><br> Включение / выключение рассылки всех ловушек (Trap) протоколом SNMP. </p>
<p><strong><u>Trap Address</u></strong><br> Список IP-адресов и портов, на которые будут рассылаться ловушки (Trap). В списке может быть до 10 адресов. Адреса в списке разделяются пробелами. Номер порта является обязательным и записывается после IP-адреса через двоеточие. Например: 10.0.0.20:162 10.0.0.30:162</p>
<p><strong><u>Trap </u></strong><strong><u>Auth</u></strong><br> Включение / выключение рассылки ловушки по обнаружению несовпадения строки community заданному значению (см параметр <strong><u>Community</u></strong>).</p>
<p>Кнопка [По умолчанию] используется для установки значений полей из исходной конфигурации:<br> <em>MAC-адрес: </em><strong>&lt;уникальное значение заданное при изготовлении&gt;</strong><br> <em>IP-арес: </em><strong>10.0.0.10</strong><br> <em>Маска подсети: </em><strong>255.255.255.0</strong><br> <em>Шлюз по умолчанию:</em><strong>10.0.0.25</strong><br> Для того чтобы установленные исходные настройки вступили в действие, надо нажать кнопку [Применить], а для сохранения в энергонезависимой памяти - кнопку [Сохранить].</p>
`;

function Network({ user, onDeviceNameUpdate }) {
  const [config, setConfig] = useState(null);
  const [editedConfig, setEditedConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const isAdmin = user?.['admin-privilege'] === true;

  useEffect(() => {
    loadNetworkConfig();
  }, []);

  const loadNetworkConfig = async () => {
    try {
      const data = await api.get('/get-net');
      setConfig(data);
      setEditedConfig(data);
    } catch (error) {
      console.error('Failed to load network config:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    if (!isAdmin) return;
    setEditedConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleBooleanChange = (field, value) => {
    if (!isAdmin) return;
    setEditedConfig(prev => ({
      ...prev,
      [field]: value === 'true'
    }));
  };

  // Валидация MAC адреса (формат XX-XX-XX-XX-XX-XX)
  const isValidMac = (value) => {
    if (!value) return true; // пустое поле валидно
    // Только формат с дефисами
    const macRegex = /^([0-9A-Fa-f]{2}-){5}([0-9A-Fa-f]{2})$/;
    return macRegex.test(value);
  };

  // Валидация IP адреса
  // optional=true означает что пустое поле валидно
  const isValidIp = (value, optional = false) => {
    if (!value) return optional;
    const parts = value.split('.');
    if (parts.length !== 4) return false;
    return parts.every(part => {
      const num = parseInt(part, 10);
      return !isNaN(num) && num >= 0 && num <= 255 && part === num.toString();
    });
  };

  // Валидация MTU (1-1500), обязательное поле
  const isValidMtu = (value) => {
    if (!value) return false;
    const num = parseInt(value, 10);
    return !isNaN(num) && num >= 1 && num <= 1500;
  };

  // Проверяем валидность всех полей формы
  const isFormValid = () => {
    if (!editedConfig) return false;
    
    // Обязательные поля
    const requiredFields = {
      mac: isValidMac(editedConfig.mac),
      ip: isValidIp(editedConfig.ip),
      'ip-mask': isValidIp(editedConfig['ip-mask']),
      'ip-gateway': isValidIp(editedConfig['ip-gateway']),
      mtu: isValidMtu(editedConfig.mtu),
    };
    
    // Опциональные поля: trap-addr и name (не проверяем)
    // trap-addr валидируется только если заполнено
    const trapAddrValid = !editedConfig['trap-addr'] || isValidIp(editedConfig['trap-addr'], true);
    
    return Object.values(requiredFields).every(valid => valid) && trapAddrValid;
  };

  const handleMacChange = (value) => {
    if (!isAdmin) return;
    // Просто сохраняем значение как есть, без маски
    handleInputChange('mac', value);
  };

  const handleIpChange = (field, value) => {
    if (!isAdmin) return;
    // Просто сохраняем значение как есть, без маски
    handleInputChange(field, value);
  };

  const handleSave = async () => {
    if (!isAdmin) return;
    
    // Проверяем валидность всех обязательных полей
    if (!isFormValid()) {
      alert('Пожалуйста, заполните все обязательные поля корректно');
      return;
    }
    
    // Запоминаем старый IP для проверки изменения
    const oldIp = config?.ip;
    const newIp = editedConfig?.ip;
    const ipChanged = oldIp && newIp && oldIp !== newIp;
    
    setSaving(true);
    try {
      // Подготавливаем данные, убедимся что опциональные поля - пустые строки если не заполнены
      const dataToSave = {
        ...editedConfig,
        'trap-addr': editedConfig['trap-addr'] || '',
        name: editedConfig.name || '',
      };
      
      await api.post('/set-net', dataToSave);
      await api.post('/accept?section=NET');
      setConfig(dataToSave);
      
      // Обновляем имя устройства в шапке
      if (onDeviceNameUpdate) {
        const displayName = dataToSave.name && dataToSave.name.toLowerCase() !== 'noname' 
          ? dataToSave.name 
          : '';
        onDeviceNameUpdate(displayName);
      }
      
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
        
        // Небольшая задержка перед редиректом
        setTimeout(() => {
          window.location.href = newUrl;
        }, 2000);
      } else {
        alert('Сетевая конфигурация успешно сохранена');
      }
    } catch (error) {
      console.error('Failed to save network config:', error);
      alert('Ошибка сохранения конфигурации');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="section-loading">Загрузка сетевой конфигурации...</div>;
  }

  const booleanFields = ['snmp', 'trap', 'trap-auth', 'igmp'];
  const ipFields = ['ip', 'ip-mask', 'ip-gateway', 'trap-addr'];

  return (
    <div className="network-section">
      <div className="section-header-with-help">
        <h2>Сетевая конфигурация</h2>
        <button 
          type="button" 
          className="help-button" 
          onClick={() => setShowHelp(!showHelp)}
          title={showHelp ? "Скрыть справку" : "Показать справку"}
        >
          {showHelp ? '✕' : '?'}
        </button>
      </div>
      
      {showHelp && (
        <div className="help-block">
          <div className="help-content" dangerouslySetInnerHTML={{ __html: STAT_HELP_CONTENT }} />
        </div>
      )}
      
      <div className="config-form">
        <div className="form-group">
          <label>MAC адрес (mac) *</label>
          <input 
            type="text" 
            value={editedConfig?.mac || ''} 
            onChange={(e) => handleMacChange(e.target.value)}
            readOnly={!isAdmin}
            placeholder="XX-XX-XX-XX-XX-XX"
            maxLength="17"
            className={!isValidMac(editedConfig?.mac) ? 'error' : ''}
          />
          {!isValidMac(editedConfig?.mac) && (
            <span className="error-message">Некорректный MAC адрес (формат: XX-XX-XX-XX-XX-XX)</span>
          )}
        </div>
        <div className="form-group">
          <label>IP адрес (ip) *</label>
          <input 
            type="text" 
            value={editedConfig?.ip || ''} 
            onChange={(e) => handleIpChange('ip', e.target.value)}
            readOnly={!isAdmin}
            placeholder="192.168.1.1"
            maxLength="15"
            className={!isValidIp(editedConfig?.ip) ? 'error' : ''}
          />
          {!isValidIp(editedConfig?.ip) && (
            <span className="error-message">Некорректный IP адрес</span>
          )}
        </div>
        <div className="form-group">
          <label>Маска подсети (ip-mask) *</label>
          <input 
            type="text" 
            value={editedConfig?.['ip-mask'] || ''} 
            onChange={(e) => handleIpChange('ip-mask', e.target.value)}
            readOnly={!isAdmin}
            placeholder="255.255.255.0"
            maxLength="15"
            className={!isValidIp(editedConfig?.['ip-mask']) ? 'error' : ''}
          />
          {!isValidIp(editedConfig?.['ip-mask']) && (
            <span className="error-message">Некорректная маска подсети</span>
          )}
        </div>
        <div className="form-group">
          <label>Шлюз (ip-gateway) *</label>
          <input 
            type="text" 
            value={editedConfig?.['ip-gateway'] || ''} 
            onChange={(e) => handleIpChange('ip-gateway', e.target.value)}
            readOnly={!isAdmin}
            placeholder="192.168.1.1"
            maxLength="15"
            className={!isValidIp(editedConfig?.['ip-gateway']) ? 'error' : ''}
          />
          {!isValidIp(editedConfig?.['ip-gateway']) && (
            <span className="error-message">Некорректный адрес шлюза</span>
          )}
        </div>
        <div className="form-group">
          <label>MTU (mtu) *</label>
          <input 
            type="text" 
            value={editedConfig?.mtu || ''} 
            onChange={(e) => handleInputChange('mtu', e.target.value)}
            readOnly={!isAdmin}
            placeholder="1-1500"
            maxLength="4"
            className={!isValidMtu(editedConfig?.mtu) ? 'error' : ''}
          />
          {!isValidMtu(editedConfig?.mtu) && (
            <span className="error-message">MTU должно быть от 1 до 1500</span>
          )}
        </div>
        <div className="form-group">
          <label>Имя устройства (name)</label>
          <input 
            type="text" 
            value={editedConfig?.name || ''} 
            onChange={(e) => handleInputChange('name', e.target.value)}
            readOnly={!isAdmin}
            maxLength="64"
          />
        </div>
        <div className="form-group">
          <label>SNMP (snmp)</label>
          {isAdmin ? (
            <select 
              value={editedConfig?.snmp ? 'true' : 'false'}
              onChange={(e) => handleBooleanChange('snmp', e.target.value)}
            >
              <option value="false">Off</option>
              <option value="true">On</option>
            </select>
          ) : (
            <input type="text" value={config?.snmp ? 'On' : 'Off'} readOnly />
          )}
        </div>
        <div className="form-group">
          <label>SNMP Community (community)</label>
          <input 
            type="text" 
            value={editedConfig?.community || ''} 
            onChange={(e) => handleInputChange('community', e.target.value)}
            readOnly={!isAdmin}
            maxLength="32"
          />
        </div>
        <div className="form-group">
          <label>SNMP Trap (trap)</label>
          {isAdmin ? (
            <select 
              value={editedConfig?.trap ? 'true' : 'false'}
              onChange={(e) => handleBooleanChange('trap', e.target.value)}
            >
              <option value="false">Off</option>
              <option value="true">On</option>
            </select>
          ) : (
            <input type="text" value={config?.trap ? 'On' : 'Off'} readOnly />
          )}
        </div>
        <div className="form-group">
          <label>SNMP Trap адрес (trap-addr)</label>
          <textarea 
            value={editedConfig?.['trap-addr'] || ''} 
            onChange={(e) => handleIpChange('trap-addr', e.target.value)}
            readOnly={!isAdmin}
            rows="2"
            className={editedConfig?.['trap-addr'] && !isValidIp(editedConfig?.['trap-addr'], true) ? 'error' : ''}
          />
          {editedConfig?.['trap-addr'] && !isValidIp(editedConfig?.['trap-addr'], true) && (
            <span className="error-message">Некорректный SNMP Trap адрес</span>
          )}
        </div>
        <div className="form-group">
          <label>SNMP Trap Auth (trap-auth)</label>
          {isAdmin ? (
            <select 
              value={editedConfig?.['trap-auth'] ? 'true' : 'false'}
              onChange={(e) => handleBooleanChange('trap-auth', e.target.value)}
            >
              <option value="false">Off</option>
              <option value="true">On</option>
            </select>
          ) : (
            <input type="text" value={config?.['trap-auth'] ? 'On' : 'Off'} readOnly />
          )}
        </div>
        <div className="form-group">
          <label>IGMP (igmp)</label>
          {isAdmin ? (
            <select 
              value={editedConfig?.igmp ? 'true' : 'false'}
              onChange={(e) => handleBooleanChange('igmp', e.target.value)}
            >
              <option value="false">Off</option>
              <option value="true">On</option>
            </select>
          ) : (
            <input type="text" value={config?.igmp ? 'On' : 'Off'} readOnly />
          )}
        </div>
        {isAdmin && (
          <button 
            className="btn-primary" 
            onClick={handleSave}
            disabled={saving || !isFormValid()}
          >
            {saving ? 'Сохранение...' : 'Сохранить'}
          </button>
        )}
      </div>

      <div className="network-description">
        <p>
          <strong>Описание параметров:</strong>
        </p>
        <ul>
          <li><strong>mac</strong> — MAC адрес устройства в формате XX-XX-XX-XX-XX-XX (аппаратный адрес сетевого интерфейса)</li>
          <li><strong>ip</strong> — IP адрес устройства в локальной сети (формат: 0-255.0-255.0-255.0-255)</li>
          <li><strong>ip-mask</strong> — маска подсети для определения диапазона сети (например, 255.255.255.0)</li>
          <li><strong>ip-gateway</strong> — адрес шлюза по умолчанию для доступа к внешним сетям</li>
          <li><strong>mtu</strong> — максимальный размер передаваемого блока данных (MTU) в байтах (диапазон: 1-1500, стандарт: 1500)</li>
          <li><strong>name</strong> — пользовательское имя устройства для идентификации в сети (до 64 символов)</li>
          <li><strong>snmp</strong> — статус протокола SNMP (Simple Network Management Protocol) для мониторинга и управления</li>
          <li><strong>community</strong> — строка community для аутентификации SNMP запросов (обычно "public" для чтения, до 32 символов)</li>
          <li><strong>trap</strong> — статус отправки SNMP trap-сообщений (уведомлений о событиях)</li>
          <li><strong>trap-addr</strong> — IP адрес сервера для получения SNMP trap-сообщений</li>
          <li><strong>trap-auth</strong> — статус аутентификации для SNMP trap-сообщений (повышенная безопасность)</li>
          <li><strong>igmp</strong> — статус протокола IGMP (Internet Group Management Protocol) для управления multicast группами</li>
        </ul>
        {isAdmin ? (
          <p className="network-note">
            Для редактирования доступны все поля. После внесения изменений нажмите кнопку "Сохранить".
          </p>
        ) : (
          <p className="network-note">
            Для изменения конфигурации требуются права администратора.
          </p>
        )}
      </div>
    </div>
  );
}

export default Network;
