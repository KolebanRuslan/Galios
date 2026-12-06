import { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import '../../styles/switches.css';

const switchesMenuItems = [
  { id: 'switch', label: 'Switch' },
  { id: 'vtu', label: 'VTU (VLAN)' },
  { id: 'atu', label: 'ATU' },
];

const SWITCHES_TAB_STORAGE_KEY = 'galios.active-switches-tab';

function Switches({ user }) {
  const [switchesData, setSwitchesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [editingSwitch, setEditingSwitch] = useState(null);
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [selectedSwitch, setSelectedSwitch] = useState(null);
  const [priorityData, setPriorityData] = useState({});
  const [activeTab, setActiveTab] = useState(() => {
    try {
      const stored = sessionStorage.getItem(SWITCHES_TAB_STORAGE_KEY);
      const valid = switchesMenuItems.some((item) => item.id === stored);
      return valid ? stored : 'switch';
    } catch {
      return 'switch';
    }
  });
  const [atuData, setAtuData] = useState(null);
  const [atuLoading, setAtuLoading] = useState(false);
  const [atuDisplayNumber, setAtuDisplayNumber] = useState('0');

  const isAdmin = user?.['admin-privilege'];

  // Сохранение активной вкладки в sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem(SWITCHES_TAB_STORAGE_KEY, activeTab);
    } catch (err) {
      console.warn('Failed to save active tab:', err);
    }
  }, [activeTab]);

  // Load switches on mount and when switching tabs
  useEffect(() => {
    loadSwitches();
  }, [activeTab]);

  const loadSwitches = async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await api.getSwitches();
      setSwitchesData(data.switches || []);
    } catch (err) {
      console.error('Failed to load switches:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleRowClick = (switchItem) => {
    const switchNumber = switchItem.switch;
    
    // Save selection to localStorage
    localStorage.setItem('switches_selected_switch', switchNumber.toString());
    
    setSelectedSwitch(switchNumber);
    setPriorityData({
      qmgr: switchItem.qmgr || 'fair',
      'core-tag': switchItem['core-tag'] || '',
      'use-dtag': switchItem['use-dtag'] || false,
      ip_pri0: switchItem.ip_pri0 || '',
      ip_pri1: switchItem.ip_pri1 || '',
      ip_pri2: switchItem.ip_pri2 || '',
      ip_pri3: switchItem.ip_pri3 || '',
      tag_pri0: switchItem.tag_pri0 || '',
      tag_pri1: switchItem.tag_pri1 || '',
      tag_pri2: switchItem.tag_pri2 || '',
      tag_pri3: switchItem.tag_pri3 || '',
    });
  };

  const handlePriorityChange = (field, value) => {
    setPriorityData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // If editing and saving from priority section for selected switch
      let dataToSave = { ...formData };
      
      // If we're saving priority data for the selected switch
      if (selectedSwitch !== null && editingSwitch === null) {
        // Saving only priority changes
        const switchToUpdate = switchesData.find(s => s.switch === selectedSwitch);
        dataToSave = {
          ...switchToUpdate,
          ...priorityData,
          switch: selectedSwitch
        };
      } else if (editingSwitch === selectedSwitch) {
        // If editing the selected switch, include priority data
        dataToSave = { ...formData, ...priorityData };
      }
      
      await api.setSwitch(dataToSave);
      await loadSwitches();
      setEditingSwitch(null);
      setFormData({});
      
      // Refresh priority data for selected switch
      const updatedData = await api.getSwitches();
      const updatedSwitch = updatedData.switches.find(s => s.switch === selectedSwitch);
      if (updatedSwitch) {
        handleRowClick(updatedSwitch);
      }
    } catch (err) {
      console.error('Failed to save switch configuration:', err);
      alert('Не удалось сохранить конфигурацию свитча');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async (switchNumber) => {
    if (!window.confirm(`Сбросить настройки Switch ${switchNumber} к значениям по умолчанию?`)) {
      return;
    }

    try {
      await api.setDefault({ section: 'SWITCH', switch: switchNumber });
      await loadSwitches();
    } catch (err) {
      console.error('Failed to reset switch:', err);
      alert('Не удалось сбросить конфигурацию');
    }
  };

  // ATU функции (используем тот же selectedSwitch для унификации выбора)
  const handleAtuRowClick = (switchItem) => {
    // Используем общий handleRowClick для синхронизации
    handleRowClick(switchItem);
    // Загружаем данные ATU для выбранного свитча
    loadAtuData(switchItem.switch);
  };

  const loadAtuData = async (switchNumber) => {
    if (switchNumber === null || switchNumber === undefined) return;
    
    setAtuLoading(true);
    try {
      const data = await api.post('/get-non-empty-atu', { switch: switchNumber });
      setAtuData(data);
    } catch (err) {
      console.error('Failed to load ATU data:', err);
      setAtuData(null);
    } finally {
      setAtuLoading(false);
    }
  };

  const handleAtuInputChange = (value) => {
    // Если поле пустое или только пробелы, устанавливаем 0
    if (value === '' || value.trim() === '') {
      setAtuDisplayNumber('0');
      return;
    }
    
    const num = parseInt(value, 10);
    // Если число валидно и в диапазоне 0-255, сохраняем
    if (!isNaN(num) && num >= 0 && num <= 255) {
      setAtuDisplayNumber(String(num));
    }
    // Если число больше 255, устанавливаем 255
    else if (!isNaN(num) && num > 255) {
      setAtuDisplayNumber('255');
    }
  };

  const handleOpenAtu = () => {
    const num = parseInt(atuDisplayNumber, 10);
    if (isNaN(num) || num < 0 || num > 255) {
      alert('Пожалуйста, введите корректное значение ATU (0-255)');
      return;
    }
    // TODO: Implement open ATU logic
    console.log('Opening ATU:', num);
  };

  const handleClearAllAtu = () => {
    if (confirm('Вы уверены, что хотите очистить все записи ATU?')) {
      // TODO: Implement clear all ATU logic
      console.log('Clearing all ATU entries');
    }
  };

  // Auto-select first row on initial load (works for all tabs)
  useEffect(() => {
    if (switchesData.length > 0 && selectedSwitch === null) {
      // Try to restore saved selection from localStorage
      const savedSelection = localStorage.getItem('switches_selected_switch');
      
      if (savedSelection !== null) {
        const savedSwitchNumber = Number(savedSelection);
        const savedSwitch = switchesData.find(s => s.switch === savedSwitchNumber);
        
        if (savedSwitch) {
          handleRowClick(savedSwitch);
          return;
        }
      }
      
      // If no saved selection or saved switch not found, select first row
      handleRowClick(switchesData[0]);
    }
  }, [switchesData]);

  // Автоопрос ATU каждые 6 секунд когда открыта вкладка ATU
  useEffect(() => {
    if (activeTab === 'atu' && selectedSwitch !== null) {
      // Загрузить данные сразу при переключении на вкладку ATU
      loadAtuData(selectedSwitch);
      
      // Установить интервал для автоопроса
      const interval = setInterval(() => {
        loadAtuData(selectedSwitch);
      }, 6000);

      return () => clearInterval(interval);
    }
  }, [activeTab, selectedSwitch]);

  if (loading) {
    return (
      <div className="section-loading">
        <div className="spinner"></div>
        <p>Загрузка конфигурации свитчей...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="section-error">
        <h2>Ошибка загрузки</h2>
        <p>Не удалось загрузить конфигурацию свитчей.</p>
        <button onClick={loadSwitches} className="btn-retry">
          Повторить попытку
        </button>
      </div>
    );
  }

  return (
    <div className="switches-section">
      <div className="section-header-with-help">
        <h2>Свитчи</h2>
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
          <div className="help-content">
            <h3>Настройки свитчей</h3>
            <p>На панели настройки свитчей имеется таблица для выбора свитчей, отображающая текущее значение настроек. Под таблицей расположены кнопки для входа в подразделы настройки для выбранного свитча.</p>
            
            <h3>Switch</h3>
            <p>Подраздел Switch содержит настройки, применимые к свитчу целиком.</p>
            
            <p><strong><u>core_tag</u></strong><br />
            Определяет значение CoreTag, использующееся для анализа наличия тэга во входящем пакете портами.</p>
            
            <p><strong><u>qmgr</u></strong><br />
            Cпособ выборки пакетов для отправки из выходных очередей порта.<br />
            fixed = передача пакетов из очереди с меньшим приоритетом будет производиться только в случае, если все очереди с большим приоритетом пусты.<br />
            fair = пакеты из очередей с высоким приоритетом передаются на выход порта чаще, чем из очередей с низким приоритетом. Частота выборки пакетов из очередей распределена в соотношении Q0:Q1:Q2:Q3 = 8:4:2:1.</p>
            
            <p><strong><u>use_dtag</u></strong><br />
            Выбор тэга-источника данных для назначения параметров входящему пакету с двумя тэгами:<br />
            on = то VLAN и FPri/QPri пакета назначаются из полей VLAN и User&nbsp;Prior второго (отбрасываемого) тэга.<br />
            off = VLAN и FPri/QPri назначаются из полей основного тэга.</p>
            
            <p><strong><u>ip_pri 0 - ip_pri 3</u></strong><br />
            Таблица IP_PRI, использующаяся для трансляции приоритетов из 64 возможных значений поля DiffServ (TC для IPv6) в значение приоритета QPri коммутатора от 0 до 3. Для каждого QPri задается свой список значений диапазоном или через запятую. Значения в полях ip_pri могут повторяться, в этом случае в настройки будет принято значение из поля с наибольшим индексом (назначено наибольшее значение QPri).</p>
            
            <p><strong><u>tag_pri 0 - tag_pri 3</u></strong><br />
            Таблица TAG_PRI, использующаяся для трансляции приоритетов из 8 возможных значений поля User Prior тэга в значение приоритета QPri коммутатора от 0 до 3. Для каждого QPri задается свой список значений через запятую. Значения в полях tag_pri могут повторяться, в этом случае в настройки будет принято значение из поля с наибольшим индексом (назначено наибольшее значение QPri).</p>
            
            <h3>VTU (VLAN)</h3>
            <p>Подраздел VTU (VLAN) используется для просмотра, добавления и удаления записей таблицы VTU. Таблица VTU используется для определения портов назначения для пакетов по их идентификаторам VLAN (если для порта включена поддержка VLAN 802.1Q).<br />
            Подраздел состоит из таблицы VTU в виде списка VLAN, в которой можно засветкой выбрать запись для редактирования параметров, и набора параметров внизу таблицы. Таблица содержит записи, состоящие из VLAN (идентификатора VLAN) и связанного с ним списком портов. Кнопка [Создать] позволяет создать новую VLAN с идентификатором из поля слева от кнопки. Запись добавляетяся в таблицу по кнопке [Применить], возможно после редактирования полей. Кнопка [Удалить] позволяет удалить выбранную запись (запись под засветкой). Запись таблицы содержит следующие поля:</p>
            
            <p><strong><u>VLAN</u></strong><br />
            Идентификатор VLAN - с ним производится сравнение идентификатора VLAN входящего пакета при трансляции VTU. В качестве идентификатора VLAN может использоваться VLAN из тэга пакета или PVID назначенный портом при приеме.</p>
            
            <p><strong><u>dbnum</u></strong><br />
            Идентификатор таблицы ATU, которая будет использоваться для трансляции пакетов данной VLAN.</p>
            
            <p><strong><u>prior</u></strong><br />
            Значение поля от 0 до 7 используется для переопределения приоритета FPri пакетов. QPri переопределяется двумя старшими разрядами поля, младший разряд поля не влияет на QPri.</p>
            
            <p><strong><u>pri_ovr</u></strong><br />
            Поле содержит флаг для управления переопределением приоритета пакетов, принадлежащих данной VLAN. Если флаг установлен, приоритет пакетов заменяется на значение поля &ldquo;prior&rdquo; данной записи. Переопределение производится только для пакетов, принятых портами у которых в настройках установлен флаг VTU_ovr.</p>
            
            <p><strong><u>Member Tag</u></strong><br />
            Поле определяет состав портов, входящих в данную VLAN 802.1Q (вектор VPV). Поле &ldquo;member_tag&rdquo; содержит набор переменных – по переменной на каждый существующий порта коммутатора. Значение переменной определяет, будут ли пакеты передаваться на этот порт в соответствии с ограничениями выбранной политики 802.1Q и, если будут, то способ формирования тэга на выходе.<br />
            not_member = Пакеты не передаются в порт (порт не входит в VPV).<br />
            unmodified = Тэги не добавляются и не удаляются. Все пакеты передаются без изменений.<br />
            untagged = Тэги удаляются при отправке. Пакеты без тэга передаются без изменений.<br />
            tagged = Тэги добавляются при отправке. Пакеты с тэгом передаются без изменений.</p>
            
            <p><strong><u>Port State</u></strong><br />
            Поле позволяет управлять состоянием каждого порта, входящего в VLAN. Данная возможность используется для работы протокола per-VLAN-STP.</p>
            
            <h3>ATU</h3>
            <p>Подраздел позволяет просматривать и редактировать таблицы ATU. Таблица ATU состоит из записей, определяющих по MAC-адресу получателя DA, на какие порты должен быть передан пакет. Записи могут добавляться динамически механизмом обучения, который связывает порт, на который принимается пакет с SA. Динамические записи удаляются из ATU по истечении таймаута. Пользователь может добавлять в таблицу статические записи, не удаляемые по таймауту. В коммутаторе доступно 256 таблиц ATU, которые могут быть связаны с разными портами или VLAN.<br />
            Вверху подраздела выводится список непустых таблиц ATU (ATU, содержащих хотя бы одну запись).<br />
            В поле &quot;ATU для отображения&quot; вводится номер таблицы от 0 до 255, которая будет отображаться или редактироваться по нажатию на кнопку [Открыть]. Кнопка [Очистить все таблицы] позволяет удалить все динамические записи во всех ATU. Статические записи не удаляются.<br />
            Далее выводится выбранная для отображения таблица ATU, в которой засветкой выделяется запись для редактирования полей. Справа от выбранной записи отображается кнопка [Удалить] которая используется для удаления записи из таблицы. Запись ATU имеет следующие поля:</p>
            
            <p><strong><u>MAC</u></strong><br />
            Физический адрес устройства - с ним производится сравнение DA входящего пакета при поиске в таблице ATU.</p>
            
            <p><strong><u>DPV</u></strong><br />
            Список портов назначения, на которые разрешена передача пакетов с DA, соответствующим MAC-адресу записи. Список представлен в виде чекбоксов (по чекбоксу на порт), где установленный флаг разрешает трансляцию пакета на соответствующий порт свитча.</p>
            
            <p><strong><u>Trunk ID</u></strong><br />
            Идентификатор транковой группы, с которой связан данный MAC-адрес</p>
            
            <p><strong><u>Priority</u></strong><br />
            Значение поля от 0 до 7 используется для переопределения приоритета пакетов (используются два старших бита).</p>
            
            <p><strong><u>Entry State</u></strong><br />
            aging: XX = Если запись динамическая (создана в процессе обучения алгоритмом коммутатора), поле содержит время в 42-х секундных интервалах, оставшееся до истечения таймера устаревания.<br />
            static = Пакеты с unicast адресами (без групповой адресации), в которых DA соответствует MAC-адресу записи, рассылаются только на порты, заданные в поле &ldquo;DPV&rdquo; этой записи. Приоритет пакетов не переопределяется.<br />
            mult_filter = Пакеты с multicast адресами (с групповой адресацией), в которых DA соответствует MAC-адресу записи, рассылаются только на порты, заданные в поле &ldquo;DPV&rdquo; этой записи. Приоритет пакетов не переопределяется.<br />
            pri_ovr = Пакеты с unicast и multicast адресами, в которых DA соответствует MAC-адресу записи, рассылаются только на порты, заданные в поле &ldquo;DPV&rdquo; этой записи. Если DA или SA пакета соответствует MAC-адресу записи, приоритет пакета заменяется значением поля &ldquo;prior&rdquo; записи. Переопределение производится только для пакетов, принятых портами у которых установлен флаг DA_ovr или SA_ovr (см. настройки порта).<br />
            mgmt_ovr = Запись используется для определения класса пакетов для протоколов управления 2-го уровня (MGMT). Если DA пакета (unicast или multicast) соответствует MAC-адресу записи, пакет пересылаются на порт управляющего процессора. Приоритет таких пакетов переопределяется значением поля &ldquo;prior&rdquo; данной записи вне зависимости от прочих настроек.<br />
            non_rate_lim = Данный тип записи позволяет определить класс трафика с групповой адресацией, для которого снимается ограничение скорости порта на входе коммутатора. К классу будут относиться все пакеты, в которых DA соответствует MAC-адресу записи.<br />
            invalid = Запись недействительна и будет удалена из таблицы.<br />
            Редактируемые значения полей помещаются в выбранную запись кнопкой [Изменить].<br />
            Второй идентичный набор редактируемых полей используется для добавления новой записи в таблицу кнопкой [Добавить].<br />
            Измененная таблица вступает в действие после нажатия кнопки [Применить].</p>
          </div>
        </div>
      )}

      <nav className="statistics-menu">
        <ul>
          {switchesMenuItems.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={activeTab === item.id ? 'active' : ''}
                onClick={() => setActiveTab(item.id)}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {activeTab === 'switch' && (
        <>
          <div className="table-container">
        <table className="switches-table">
          <thead>
            <tr>
              <th>switch</th>
              <th>model</th>
              <th>qmgr</th>
              <th>use-dtag</th>
              <th>core-tag</th>
              {isAdmin && <th>Действия</th>}
            </tr>
          </thead>
          <tbody>
            {switchesData.map((switchItem) => {
              const isEditing = editingSwitch === switchItem.switch;
              const isSelected = selectedSwitch === switchItem.switch;
              const data = isEditing ? formData : switchItem;

              return (
                <tr 
                  key={switchItem.switch}
                  className={isSelected ? 'row-selected' : ''}
                  onClick={() => handleRowClick(switchItem)}
                  style={{ cursor: 'pointer' }}
                >
                  <td className="switch-number">{switchItem.switch}</td>
                  <td>{data.model}</td>
                  <td>
                    {isEditing ? (
                      <select
                        value={data.qmgr || 'fair'}
                        onChange={(e) => handleChange('qmgr', e.target.value)}
                        className="table-select"
                      >
                        <option value="fair">Fair</option>
                        <option value="strict">Strict</option>
                      </select>
                    ) : (
                      <span className="value-text">{data.qmgr}</span>
                    )}
                  </td>
                  <td>
                    {isEditing ? (
                      <input
                        type="checkbox"
                        checked={data['use-dtag'] || false}
                        onChange={(e) => handleChange('use-dtag', e.target.checked)}
                        className="table-checkbox"
                      />
                    ) : (
                      <span className={`status-badge ${data['use-dtag'] ? 'active' : 'inactive'}`}>
                        {data['use-dtag'] ? 'On' : 'Off'}
                      </span>
                    )}
                  </td>
                  <td>
                    {isEditing ? (
                      <input
                        type="text"
                        value={data['core-tag'] || ''}
                        onChange={(e) => handleChange('core-tag', e.target.value)}
                        className="table-input"
                        placeholder="0x8100"
                      />
                    ) : (
                      <code className="code-value">{data['core-tag']}</code>
                    )}
                  </td>
                  {isAdmin && (
                    <td className="actions-cell">
                      <div className="action-buttons">
                        <button 
                          onClick={() => handleReset(switchItem.switch)} 
                          className="btn-action btn-reset-small"
                          title="Сброс к значениям по умолчанию"
                        >
                          Сброс
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {selectedSwitch !== null && (
        <div className="priority-mapping-section">
          <h3>Настройки для switch {selectedSwitch}</h3>
          
          <div className="switch-params-section">
            <h4>Основные параметры</h4>
            <div className="switch-params-grid">
              <div className="param-field">
                <label htmlFor="qmgr">qmgr:</label>
                <select
                  id="qmgr"
                  value={priorityData.qmgr || 'fair'}
                  onChange={(e) => handlePriorityChange('qmgr', e.target.value)}
                  className="param-select"
                  disabled={!isAdmin}
                >
                  <option value="fair">Fair</option>
                  <option value="fixed">Fixed</option>
                </select>
              </div>
              
              <div className="param-field">
                <label htmlFor="core-tag">core-tag:</label>
                <input
                  id="core-tag"
                  type="text"
                  value={priorityData['core-tag'] || ''}
                  onChange={(e) => handlePriorityChange('core-tag', e.target.value)}
                  placeholder="0x8100"
                  className="param-input"
                  disabled={!isAdmin}
                />
              </div>
              
              <div className="param-field param-field-checkbox">
                <label htmlFor="use-dtag">use-dtag:</label>
                <input
                  id="use-dtag"
                  type="checkbox"
                  checked={priorityData['use-dtag'] || false}
                  onChange={(e) => handlePriorityChange('use-dtag', e.target.checked)}
                  className="param-checkbox"
                  disabled={!isAdmin}
                />
              </div>
            </div>
          </div>
          
          <div className="priority-fields-container">
            <div className="priority-group">
              <h4>ip_pri0-3 (DSCP → Queue)</h4>
              <div className="priority-fields">
                <div className="priority-field">
                  <label htmlFor="ip_pri0">ip_pri0:</label>
                  <input
                    id="ip_pri0"
                    type="text"
                    value={priorityData.ip_pri0 || ''}
                    onChange={(e) => handlePriorityChange('ip_pri0', e.target.value)}
                    placeholder="0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15"
                    className="priority-input"
                    disabled={!isAdmin}
                  />
                </div>
                <div className="priority-field">
                  <label htmlFor="ip_pri1">ip_pri1:</label>
                  <input
                    id="ip_pri1"
                    type="text"
                    value={priorityData.ip_pri1 || ''}
                    onChange={(e) => handlePriorityChange('ip_pri1', e.target.value)}
                    placeholder="16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31"
                    className="priority-input"
                    disabled={!isAdmin}
                  />
                </div>
                <div className="priority-field">
                  <label htmlFor="ip_pri2">ip_pri2:</label>
                  <input
                    id="ip_pri2"
                    type="text"
                    value={priorityData.ip_pri2 || ''}
                    onChange={(e) => handlePriorityChange('ip_pri2', e.target.value)}
                    placeholder="32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47"
                    className="priority-input"
                    disabled={!isAdmin}
                  />
                </div>
                <div className="priority-field">
                  <label htmlFor="ip_pri3">ip_pri3:</label>
                  <input
                    id="ip_pri3"
                    type="text"
                    value={priorityData.ip_pri3 || ''}
                    onChange={(e) => handlePriorityChange('ip_pri3', e.target.value)}
                    placeholder="48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63"
                    className="priority-input"
                    disabled={!isAdmin}
                  />
                </div>
              </div>
            </div>

            <div className="priority-group">
              <h4>tag_pri0-3 (802.1p → Queue)</h4>
              <div className="priority-fields">
                <div className="priority-field">
                  <label htmlFor="tag_pri0">tag_pri0:</label>
                  <input
                    id="tag_pri0"
                    type="text"
                    value={priorityData.tag_pri0 || ''}
                    onChange={(e) => handlePriorityChange('tag_pri0', e.target.value)}
                    placeholder="1,2"
                    className="priority-input"
                    disabled={!isAdmin}
                  />
                </div>
                <div className="priority-field">
                  <label htmlFor="tag_pri1">tag_pri1:</label>
                  <input
                    id="tag_pri1"
                    type="text"
                    value={priorityData.tag_pri1 || ''}
                    onChange={(e) => handlePriorityChange('tag_pri1', e.target.value)}
                    placeholder="0,3"
                    className="priority-input"
                    disabled={!isAdmin}
                  />
                </div>
                <div className="priority-field">
                  <label htmlFor="tag_pri2">tag_pri2:</label>
                  <input
                    id="tag_pri2"
                    type="text"
                    value={priorityData.tag_pri2 || ''}
                    onChange={(e) => handlePriorityChange('tag_pri2', e.target.value)}
                    placeholder="4,5"
                    className="priority-input"
                    disabled={!isAdmin}
                  />
                </div>
                <div className="priority-field">
                  <label htmlFor="tag_pri3">tag_pri3:</label>
                  <input
                    id="tag_pri3"
                    type="text"
                    value={priorityData.tag_pri3 || ''}
                    onChange={(e) => handlePriorityChange('tag_pri3', e.target.value)}
                    placeholder="6,7"
                    className="priority-input"
                    disabled={!isAdmin}
                  />
                </div>
              </div>
            </div>
          </div>

          {isAdmin && (
            <div className="priority-actions">
              <button 
                onClick={handleSave} 
                disabled={saving}
                className="btn-action btn-save"
              >
                {saving ? 'Сохранение...' : 'Сохранить'}
              </button>
            </div>
          )}
        </div>
      )}
        </>
      )}

      {activeTab === 'vtu' && (
        <div className="tab-content">
          <h3>VTU (VLAN)</h3>
          <p>Содержимое раздела VTU (VLAN) будет добавлено позже.</p>
        </div>
      )}

      {activeTab === 'atu' && (
        <>
          <div className="table-container">
            <table className="switches-table">
              <thead>
                <tr>
                  <th>switch</th>
                  <th>model</th>
                  <th>qmgr</th>
                  <th>use-dtag</th>
                  <th>core-tag</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {switchesData.map((switchItem) => (
                  <tr
                    key={switchItem.switch}
                    onClick={() => handleAtuRowClick(switchItem)}
                    className={selectedSwitch === switchItem.switch ? 'row-selected' : ''}
                    style={{ cursor: 'pointer' }}
                  >
                    <td className="switch-number">{switchItem.switch}</td>
                    <td>
                      <span className="value-text">{switchItem.model || '—'}</span>
                    </td>
                    <td>
                      <span className="value-text">{switchItem.qmgr || '—'}</span>
                    </td>
                    <td>
                      <span className={`status-badge ${(selectedSwitch === switchItem.switch ? priorityData['use-dtag'] : switchItem['use-dtag']) ? 'active' : 'inactive'}`}>
                        {(selectedSwitch === switchItem.switch ? priorityData['use-dtag'] : switchItem['use-dtag']) ? 'On' : 'Off'}
                      </span>
                    </td>
                    <td>
                      <code className="code-value">{switchItem['core-tag'] || '—'}</code>
                    </td>
                    <td className="actions-cell">
                      <div className="action-buttons">
                        {isAdmin && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleReset(switchItem.switch);
                            }}
                            className="btn-action btn-reset-small"
                            disabled={saving}
                          >
                            Сброс
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selectedSwitch !== null && (
            <div className="atu-info-section">
              <h3>Информация об ATU для switch {selectedSwitch}</h3>
              {atuLoading ? (
                <div className="atu-loading">
                  <div className="spinner"></div>
                  <p>Загрузка данных ATU...</p>
                </div>
              ) : atuData && atuData.entries && atuData.entries.trim() !== '' ? (
                <div className="atu-entries-found">
                  <p><strong>Обнаружены записи в следующих ATU:</strong> {atuData.entries}</p>
                </div>
              ) : (
                <div className="atu-entries-empty">
                  <p>Записи в ATU не найдены.</p>
                </div>
              )}
            </div>
          )}

          {selectedSwitch !== null && (
            <div className="atu-control-section">
              <label htmlFor="atu-display-input">ATU для отображения:</label>
              <div className="atu-control-actions">
                <input
                  id="atu-display-input"
                  type="number"
                  min="0"
                  max="255"
                  value={atuDisplayNumber}
                  onChange={(e) => handleAtuInputChange(e.target.value)}
                  onBlur={(e) => {
                    if (e.target.value === '' || e.target.value.trim() === '') {
                      setAtuDisplayNumber('0');
                    }
                  }}
                />
                <button 
                  onClick={handleOpenAtu} 
                  className="btn-primary"
                  disabled={!atuDisplayNumber || atuDisplayNumber.trim() === ''}
                >
                  Открыть
                </button>
                <button onClick={handleClearAllAtu} className="btn-secondary">
                  Очистить все
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <div className="monitors-info">
        <p>
          <strong>Описание параметров конфигурации свитча:</strong>
        </p>
        <ul>
          <li><strong>switch</strong> — номер коммутатора в системе</li>
          <li><strong>model</strong> — модель чипсета коммутатора</li>
          <li><strong>qmgr</strong> — алгоритм обработки очередей пакетов (Fair — справедливое распределение, Strict — строгий приоритет)</li>
          <li><strong>use-dtag</strong> — включение двойной VLAN-метки для провайдерских сетей (Q-in-Q, 802.1ad)</li>
          <li><strong>core-tag</strong> — значение EtherType для VLAN-тегов (стандарт: 0x8100)</li>
          <li><strong>ip_pri0, ip_pri1, ip_pri2, ip_pri3</strong> — маппинг IP DSCP приоритетов на внутренние очереди коммутатора</li>
          <li><strong>tag_pri0, tag_pri1, tag_pri2, tag_pri3</strong> — маппинг 802.1p приоритетов VLAN-тегов на внутренние очереди коммутатора</li>
        </ul>
        {isAdmin && (
          <p className="monitors-note">
            Кнопка "Сброс" восстанавливает заводские настройки свитча.
          </p>
        )}
        {!isAdmin && (
          <p className="monitors-note">
            Для редактирования конфигурации свитчей требуются права администратора.
          </p>
        )}
      </div>
    </div>
  );
}

export default Switches;
