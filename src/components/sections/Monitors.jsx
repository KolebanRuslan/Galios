import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';

function Monitors({ user }) {
  const [monitorData, setMonitorData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [configMode, setConfigMode] = useState(null); // null | 'in' | 'out'
  const [configSwitch, setConfigSwitch] = useState(null);
  const [selectedMonitorPort, setSelectedMonitorPort] = useState('');
  const [selectedSourcePorts, setSelectedSourcePorts] = useState([]);
  const [saving, setSaving] = useState(false);
  const isAdmin = user?.['admin-privilege'];

  useEffect(() => {
    loadMonitorData();
    const intervalId = window.setInterval(loadMonitorData, 2000);
    return () => window.clearInterval(intervalId);
  }, []);

  const loadMonitorData = async () => {
    try {
      const response = await api.getMonitorPorts();
      setMonitorData(Array.isArray(response.monitor) ? response.monitor : []);
      setError(false);
    } catch (err) {
      console.error('Failed to load monitor data:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const openConfigDialog = (direction, switchNumber) => {
    setConfigMode(direction);
    setConfigSwitch(switchNumber);
    setSelectedMonitorPort('');
    setSelectedSourcePorts([]);
  };

  const closeConfigDialog = () => {
    setConfigMode(null);
    setConfigSwitch(null);
    setSelectedMonitorPort('');
    setSelectedSourcePorts([]);
  };

  const handleSourcePortToggle = (portName) => {
    setSelectedSourcePorts((prev) => {
      if (prev.includes(portName)) {
        return prev.filter((p) => p !== portName);
      }
      return [...prev, portName];
    });
  };

  const handleSaveMonitor = async () => {
    if (!selectedMonitorPort) return;

    setSaving(true);
    try {
      const payload = {
        switch: configSwitch,
        state: true,
        'ports-list': selectedSourcePorts.length > 0
          ? `${selectedMonitorPort} ${selectedSourcePorts.join(',')}`
          : selectedMonitorPort
      };

      if (configMode === 'in') {
        await api.setMonitorIn(payload);
      } else {
        await api.setMonitorOut(payload);
      }

      await loadMonitorData();
      closeConfigDialog();
    } catch (err) {
      console.error('Failed to save monitor configuration:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDisableMonitor = async (direction, switchNumber) => {
    setSaving(true);
    try {
      const payload = { switch: switchNumber, state: false };
      
      if (direction === 'in') {
        await api.setMonitorIn(payload);
      } else {
        await api.setMonitorOut(payload);
      }

      await loadMonitorData();
    } catch (err) {
      console.error('Failed to disable monitor:', err);
    } finally {
      setSaving(false);
    }
  };

  const configurablePorts = monitorData.find(({ switch: switchNumber }) => switchNumber === configSwitch)?.ports || [];
  const availablePorts = configurablePorts.filter((port) => port.name !== 'cpu');

  if (loading) {
    return (
      <div className="monitors-section">
        <h2>Мониторинг портов</h2>
        <p className="section-loading">Загрузка данных мониторинга...</p>
      </div>
    );
  }

  if (error && !monitorData.length) {
    return (
      <div className="monitors-section">
        <h2>Мониторинг портов</h2>
        <p className="section-error">Не удалось загрузить данные мониторинга.</p>
      </div>
    );
  }

  return (
    <div className="monitors-section">
      <div className="monitors-section-header">
        <h2>Мониторинг портов</h2>
      </div>

      {monitorData.map(({ switch: switchNumber, ports }) => (
        <section className="monitors-switch" key={switchNumber}>
          <div className="monitors-switch-header">
            <h3 className="monitors-switch__title">Switch {switchNumber}</h3>
            {isAdmin && (
              <div className="monitors-actions">
                <button
                  type="button"
                  className="button button-primary"
                  onClick={() => openConfigDialog('in', switchNumber)}
                  disabled={saving}
                >
                  Настроить Ingress
                </button>
                <button
                  type="button"
                  className="button button-primary"
                  onClick={() => openConfigDialog('out', switchNumber)}
                  disabled={saving}
                >
                  Настроить Egress
                </button>
              </div>
            )}
          </div>
          <div className="monitors-table-wrapper">
            <table className="monitors-table">
              <colgroup>
                <col className="monitors-table__port-column" />
                <col className="monitors-table__ingress-column" />
                <col />
              </colgroup>
              <thead>
                <tr>
                  <th>Порт</th>
                  <th title="Входящий мониторинг">Ingress</th>
                  <th title="Исходящий мониторинг">Egress</th>
                </tr>
              </thead>
              <tbody>
                {ports.map((port) => (
                  <tr key={port.name}>
                    <td className="monitors-table__port-name">{port.name}</td>
                    <td className="monitors-table__state">
                      <span className={`monitor-state monitor-state--${port.ingress === 'M' ? 'monitor' : port.ingress === 'S' ? 'source' : 'none'}`}>
                        {port.ingress === 'M' ? 'Monitor' : port.ingress === 'S' ? 'Source' : '—'}
                      </span>
                    </td>
                    <td className="monitors-table__state">
                      <span className={`monitor-state monitor-state--${port.egress === 'M' ? 'monitor' : port.egress === 'S' ? 'source' : 'none'}`}>
                        {port.egress === 'M' ? 'Monitor' : port.egress === 'S' ? 'Source' : '—'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              {isAdmin && (ports.some((port) => port.ingress !== '-') || ports.some((port) => port.egress !== '-')) && (
                <tfoot>
                  <tr>
                    <td />
                    <td className="monitors-table__action">
                      {ports.some((port) => port.ingress !== '-') && (
                        <button
                          type="button"
                          className="button button-secondary"
                          onClick={() => handleDisableMonitor('in', switchNumber)}
                          disabled={saving}
                        >
                          {saving ? 'Отключение...' : 'Отключить Ingress мониторинг'}
                        </button>
                      )}
                    </td>
                    <td className="monitors-table__action">
                      {ports.some((port) => port.egress !== '-') && (
                        <button
                          type="button"
                          className="button button-secondary"
                          onClick={() => handleDisableMonitor('out', switchNumber)}
                          disabled={saving}
                        >
                          {saving ? 'Отключение...' : 'Отключить Egress мониторинг'}
                        </button>
                      )}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </section>
      ))}

      <div className="monitors-info">
        <p>
          <strong>Описание состояний:</strong>
        </p>
        <ul>
          <li><strong>Monitor (M)</strong> — порт назначен мониторящим портом (получает зеркальный трафик)</li>
          <li><strong>Source (S)</strong> — порт является источником трафика для мониторинга</li>
          <li><strong>—</strong> — порт не участвует в мониторинге</li>
        </ul>
        <p>
          <strong>Ingress</strong> — мониторинг входящего трафика (пакеты, поступающие на порты-источники)
        </p>
        <p>
          <strong>Egress</strong> — мониторинг исходящего трафика (пакеты, отправляемые с портов-источников)
        </p>
        <p className="monitors-note">
          Данные обновляются каждые 2 секунды.
        </p>
      </div>

      {configMode && (
        <div className="modal-overlay" onClick={closeConfigDialog}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Настройка {configMode === 'in' ? 'Ingress' : 'Egress'} мониторинга — Switch {configSwitch}</h3>
              <button
                type="button"
                className="modal-close-button"
                onClick={closeConfigDialog}
                aria-label="Закрыть"
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label htmlFor="monitor-port-select">Мониторящий порт (Monitor):</label>
                <select
                  id="monitor-port-select"
                  className="form-select"
                  value={selectedMonitorPort}
                  onChange={(e) => setSelectedMonitorPort(e.target.value)}
                >
                  <option value="">Выберите порт...</option>
                  {availablePorts.map((port) => (
                    <option key={port.name} value={port.name}>
                      {port.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Порты-источники (Source):</label>
                <div className="checkbox-group">
                  {availablePorts
                    .filter((port) => port.name !== selectedMonitorPort)
                    .map((port) => (
                      <label key={port.name} className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={selectedSourcePorts.includes(port.name)}
                          onChange={() => handleSourcePortToggle(port.name)}
                        />
                        <span>{port.name}</span>
                      </label>
                    ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="button button-secondary"
                onClick={closeConfigDialog}
                disabled={saving}
              >
                Отмена
              </button>
              <button
                type="button"
                className="button button-primary"
                onClick={handleSaveMonitor}
                disabled={!selectedMonitorPort || saving}
              >
                {saving ? 'Сохранение...' : 'Применить'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Monitors;
