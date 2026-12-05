import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';

function PortsStat({ user }) {
  const [portsData, setPortsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selectedPortsSwitch0, setSelectedPortsSwitch0] = useState([]);
  const [selectedPortsSwitch1, setSelectedPortsSwitch1] = useState([]);
  const [clearingSwitch0, setClearingSwitch0] = useState(false);
  const [clearingSwitch1, setClearingSwitch1] = useState(false);
  const isAdmin = user?.['admin-privilege'];

  useEffect(() => {
    loadPortsStat();
    const intervalId = window.setInterval(loadPortsStat, 2000);
    return () => window.clearInterval(intervalId);
  }, []);

  const loadPortsStat = async () => {
    try {
      const response = await api.getPortsStat();
      setPortsData(response.ports || []);
      setError(false);
    } catch (err) {
      console.error('Failed to load ports statistics:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAllSwitch = (switchNum, event) => {
    const switchPorts = portsData.filter(p => p.switch === switchNum);
    if (event.target.checked) {
      if (switchNum === 0) {
        setSelectedPortsSwitch0(switchPorts.map(p => p.port));
      } else {
        setSelectedPortsSwitch1(switchPorts.map(p => p.port));
      }
    } else {
      if (switchNum === 0) {
        setSelectedPortsSwitch0([]);
      } else {
        setSelectedPortsSwitch1([]);
      }
    }
  };

  const handleSelectPort = (switchNum, portName) => {
    if (switchNum === 0) {
      setSelectedPortsSwitch0((prev) => {
        if (prev.includes(portName)) {
          return prev.filter((p) => p !== portName);
        }
        return [...prev, portName];
      });
    } else {
      setSelectedPortsSwitch1((prev) => {
        if (prev.includes(portName)) {
          return prev.filter((p) => p !== portName);
        }
        return [...prev, portName];
      });
    }
  };

  const handleClearSelected = async () => {
    const uniqueSelectedPorts = [...new Set([
      ...selectedPortsSwitch0,
      ...selectedPortsSwitch1,
    ])];
    if (!uniqueSelectedPorts.length) return;

    setClearingSwitch0(true);
    setClearingSwitch1(true);

    try {
      await api.clearPortsStat(uniqueSelectedPorts.join(','));
      await loadPortsStat();
      setSelectedPortsSwitch0([]);
      setSelectedPortsSwitch1([]);
    } catch (err) {
      console.error('Failed to clear ports statistics:', err);
    } finally {
      setClearingSwitch0(false);
      setClearingSwitch1(false);
    }
  };

  const handleClearAll = async () => {
    setClearingSwitch0(true);
    setClearingSwitch1(true);

    try {
      await api.clearPortsStat('all');
      await loadPortsStat();
      setSelectedPortsSwitch0([]);
      setSelectedPortsSwitch1([]);
    } catch (err) {
      console.error('Failed to clear all ports statistics:', err);
    } finally {
      setClearingSwitch0(false);
      setClearingSwitch1(false);
    }
  };

  const renderSwitchTable = (switchNum) => {
    const switchPorts = portsData.filter(p => p.switch === switchNum);
    const selectedPorts = switchNum === 0 ? selectedPortsSwitch0 : selectedPortsSwitch1;
    
    if (!switchPorts.length) return null;

    const allSelected = switchPorts.length > 0 && selectedPorts.length === switchPorts.length;
    const someSelected = selectedPorts.length > 0 && selectedPorts.length < switchPorts.length;

    return (
      <div key={switchNum} className="ports-stat-switch-block">
        <div className="ports-stat-switch-header">
          <h3>Switch {switchNum}</h3>
        </div>

        <div className="ports-stat-table-wrapper">
          <table className="ports-stat-table">
            <thead>
              <tr>
                {isAdmin && (
                  <th className="ports-stat-table__checkbox-cell">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      ref={(el) => el && (el.indeterminate = someSelected)}
                      onChange={(e) => handleSelectAllSwitch(switchNum, e)}
                      aria-label="Выбрать все порты"
                    />
                  </th>
                )}
                <th>port</th>
                <th title="Входящие unicast пакеты">in-unicast</th>
                <th title="Исходящие unicast пакеты">out-unicast</th>
                <th title="Входящие broadcast пакеты">in-broadcast</th>
                <th title="Исходящие broadcast пакеты">out-broadcast</th>
                <th title="Входящие multicast пакеты">in-multicast</th>
                <th title="Исходящие multicast пакеты">out-multicast</th>
                <th title="Маленькие пакеты">in-undersize</th>
                <th title="Большие пакеты">in-oversize</th>
                <th title="Jabber пакеты">in-jabber</th>
                <th title="Фрагменты">in-fragments</th>
                <th title="Ошибки FCS">in-fcs-err</th>
                <th title="Ошибки RX">in-rx-err</th>
                <th title="Коллизии">collisions</th>
                <th title="UAS Count">uascnt</th>
                <th title="CON Count">concnt</th>
                <th title="Connection Time">ctime</th>
                <th title="Uptime">time</th>
                <th title="Virtual Cable Test">vct</th>
              </tr>
            </thead>
            <tbody>
              {switchPorts.map((port) => {
                const isSelected = selectedPorts.includes(port.port);
                return (
                  <tr key={`${switchNum}-${port.port}`} className={isSelected ? 'is-selected' : undefined}>
                    {isAdmin && (
                      <td className="ports-stat-table__checkbox-cell">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleSelectPort(switchNum, port.port)}
                          aria-label={`Выбрать порт ${port.port}`}
                        />
                      </td>
                    )}
                    <td className="ports-stat-table__port-name">{port.port}</td>
                    <td>{port['in-unicast']?.toLocaleString() || 0}</td>
                    <td>{port['out-unicast']?.toLocaleString() || 0}</td>
                    <td>{port['in-broadcast']?.toLocaleString() || 0}</td>
                    <td>{port['out-broadcast']?.toLocaleString() || 0}</td>
                    <td>{port['in-multicast']?.toLocaleString() || 0}</td>
                    <td>{port['out-multicast']?.toLocaleString() || 0}</td>
                    <td>{port['in-undersize']?.toLocaleString() || 0}</td>
                    <td>{port['in-oversize']?.toLocaleString() || 0}</td>
                    <td>{port['in-jabber']?.toLocaleString() || 0}</td>
                    <td>{port['in-fragments']?.toLocaleString() || 0}</td>
                    <td>{port['in-fcs-err']?.toLocaleString() || 0}</td>
                    <td>{port['in-rx-err']?.toLocaleString() || 0}</td>
                    <td>{port.collisions?.toLocaleString() || 0}</td>
                    <td>{port.uascnt?.toLocaleString() || 0}</td>
                    <td>{port.concnt?.toLocaleString() || 0}</td>
                    <td>{port.ctime?.toLocaleString() || 0}</td>
                    <td>{port.time?.toLocaleString() || 0}</td>
                    <td>{port.vct ? '✓' : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="ports-stat-section">
        <h2>Статистика портов</h2>
        <p className="section-loading">Загрузка статистики...</p>
      </div>
    );
  }

  if (error && !portsData.length) {
    return (
      <div className="ports-stat-section">
        <h2>Статистика портов</h2>
        <p className="section-error">Не удалось загрузить статистику портов.</p>
      </div>
    );
  }

  return (
    <div className="ports-stat-section">
      <div className="ports-stat-section-header">
        <h2>Статистика портов</h2>
        {isAdmin && portsData.length > 0 && (
          <div className="ports-stat-actions">
            <button
              type="button"
              className="button button-secondary"
              onClick={handleClearSelected}
              disabled={selectedPortsSwitch0.length === 0 && selectedPortsSwitch1.length === 0 || clearingSwitch0 || clearingSwitch1}
            >
              {(clearingSwitch0 || clearingSwitch1) ? 'Очистка...' : `Очистить выбранные (${selectedPortsSwitch0.length + selectedPortsSwitch1.length})`}
            </button>
            <button
              type="button"
              className="button button-secondary"
              onClick={handleClearAll}
              disabled={clearingSwitch0 || clearingSwitch1}
            >
              {(clearingSwitch0 || clearingSwitch1) ? 'Очистка...' : 'Очистить все'}
            </button>
          </div>
        )}
      </div>

      {!portsData.length ? (
        <p className="section-loading">Нет данных о портах.</p>
      ) : (
        <>
          {renderSwitchTable(0)}
          {renderSwitchTable(1)}
        </>
      )}

      <div className="ports-stat-info">
        <p>
          <strong>Описание параметров:</strong>
        </p>
        <ul>
          <li><strong>in-unicast</strong> — входящие unicast пакеты</li>
          <li><strong>out-unicast</strong> — исходящие unicast пакеты</li>
          <li><strong>in-broadcast</strong> — входящие broadcast пакеты</li>
          <li><strong>out-broadcast</strong> — исходящие broadcast пакеты</li>
          <li><strong>in-multicast</strong> — входящие multicast пакеты</li>
          <li><strong>out-multicast</strong> — исходящие multicast пакеты</li>
          <li><strong>in-undersize</strong> — пакеты меньше минимального размера</li>
          <li><strong>in-oversize</strong> — пакеты больше максимального размера</li>
          <li><strong>in-jabber</strong> — jabber пакеты (сверхдлинные)</li>
          <li><strong>in-fragments</strong> — фрагментированные пакеты</li>
          <li><strong>in-fcs-err</strong> — ошибки контрольной суммы кадров</li>
          <li><strong>in-rx-err</strong> — ошибки приёма пакетов</li>
          <li><strong>collisions</strong> — коллизии на порту</li>
          <li><strong>uascnt</strong> — счётчик недоступности (Unavailable Seconds)</li>
          <li><strong>concnt</strong> — счётчик соединений</li>
          <li><strong>ctime</strong> — время соединения (секунды)</li>
          <li><strong>time</strong> — время работы порта (секунды)</li>
          <li><strong>vct</strong> — поддержка Virtual Cable Test</li>
        </ul>
        <p className="ports-stat-note">
          Данные обновляются каждые 2 секунды.
        </p>
      </div>
    </div>
  );
}

export default PortsStat;
