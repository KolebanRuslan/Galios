import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';

function DslportsShow() {
  const [portsData, setPortsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    loadDslPorts();
    const intervalId = window.setInterval(loadDslPorts, 3000);
    return () => window.clearInterval(intervalId);
  }, []);

  const loadDslPorts = async () => {
    try {
      const response = await api.getDslports();
      setPortsData(response.ports || []);
      setError(false);
    } catch (err) {
      console.error('Failed to load DSL ports:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const getOperStatusClass = (status) => {
    switch (status) {
      case 'up':
        return 'dslports-status-up';
      case 'down':
        return 'dslports-status-down';
      case 'train':
        return 'dslports-status-train';
      case 'idle':
        return 'dslports-status-idle';
      default:
        return '';
    }
  };

  const formatRate = (rate) => {
    if (!rate) return '—';
    if (rate >= 1024) {
      return `${(rate / 1024).toFixed(2)} Мбит/с`;
    }
    return `${rate} Кбит/с`;
  };

  if (loading) {
    return (
      <div className="dslports-show-section">
        <h2>DSL Ports Show</h2>
        <p className="section-loading">Загрузка данных DSL портов...</p>
      </div>
    );
  }

  if (error && !portsData.length) {
    return (
      <div className="dslports-show-section">
        <h2>DSL Ports Show</h2>
        <p className="section-error">Не удалось загрузить данные DSL портов.</p>
      </div>
    );
  }

  return (
    <div className="dslports-show-section">
      <div className="dslports-show-header">
        <h2>DSL Ports Show</h2>
      </div>

      {!portsData.length ? (
        <p className="section-loading">Нет данных о DSL портах.</p>
      ) : (
        <div className="dslports-show-table-wrapper">
          <table className="dslports-show-table">
            <thead>
              <tr>
                <th rowSpan="2">Port</th>
                <th rowSpan="2">Oper Status</th>
                <th rowSpan="2">Admin Status</th>
                <th rowSpan="2">Line Profile</th>
                <th colSpan="4">Rate (Кбит/с)</th>
                <th colSpan="3">Line Quality</th>
                <th colSpan="5">Error Counters</th>
              </tr>
              <tr>
                <th title="Upstream текущая скорость">US Rate</th>
                <th title="Downstream текущая скорость">DS Rate</th>
                <th title="Upstream максимальная скорость">US Max</th>
                <th title="Downstream максимальная скорость">DS Max</th>
                <th title="Signal-to-Noise Ratio (дБ)">SNR (дБ)</th>
                <th title="Attenuation (дБ)">Attn (дБ)</th>
                <th title="Output Power (дБм)">Pwr (дБм)</th>
                <th title="Errored Seconds">ES</th>
                <th title="Severely Errored Seconds">SES</th>
                <th title="Unavailable Seconds">UAS</th>
                <th title="CRC Errors">CRC</th>
                <th title="Forward Error Correction">FEC</th>
              </tr>
            </thead>
            <tbody>
              {portsData.map((port) => (
                <tr key={port.port}>
                  <td className="dslports-show-table__port-name">{port.port}</td>
                  <td>
                    <span className={`dslports-status-badge ${getOperStatusClass(port['oper-stat'])}`}>
                      {port['oper-stat']}
                    </span>
                  </td>
                  <td>{port['admin-stat']}</td>
                  <td>{port['line-profile']}</td>
                  <td className="dslports-show-table__rate">{formatRate(port['us-rate'])}</td>
                  <td className="dslports-show-table__rate">{formatRate(port['ds-rate'])}</td>
                  <td className="dslports-show-table__rate-max">{formatRate(port['us-max'])}</td>
                  <td className="dslports-show-table__rate-max">{formatRate(port['ds-max'])}</td>
                  <td className={port.snr > 20 ? 'dslports-quality-good' : port.snr > 10 ? 'dslports-quality-medium' : 'dslports-quality-poor'}>
                    {port.snr || '—'}
                  </td>
                  <td className={port.attn < 20 ? 'dslports-quality-good' : port.attn < 40 ? 'dslports-quality-medium' : 'dslports-quality-poor'}>
                    {port.attn || '—'}
                  </td>
                  <td>{port['output-power'] || '—'}</td>
                  <td>{port.es?.toLocaleString() || 0}</td>
                  <td>{port.ses?.toLocaleString() || 0}</td>
                  <td>{port.uas?.toLocaleString() || 0}</td>
                  <td>{port.crc?.toLocaleString() || 0}</td>
                  <td>{port.fec?.toLocaleString() || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="dslports-show-info">
        <p>
          <strong>Статусы операции:</strong>
        </p>
        <ul>
          <li><strong>up</strong> — порт активен и работает</li>
          <li><strong>down</strong> — порт неактивен</li>
          <li><strong>train</strong> — порт в процессе синхронизации</li>
          <li><strong>idle</strong> — порт простаивает</li>
        </ul>
        <p>
          <strong>Параметры качества линии:</strong>
        </p>
        <ul>
          <li><strong>SNR</strong> — соотношение сигнал/шум (хорошо: &gt;20 дБ, удовлетворительно: 10-20 дБ, плохо: &lt;10 дБ)</li>
          <li><strong>Attn</strong> — затухание сигнала (хорошо: &lt;20 дБ, удовлетворительно: 20-40 дБ, плохо: &gt;40 дБ)</li>
          <li><strong>Pwr</strong> — выходная мощность передатчика (дБм)</li>
        </ul>
        <p>
          <strong>Счётчики ошибок:</strong>
        </p>
        <ul>
          <li><strong>ES</strong> — количество секунд с ошибками</li>
          <li><strong>SES</strong> — количество секунд с критическими ошибками</li>
          <li><strong>UAS</strong> — количество секунд недоступности</li>
          <li><strong>CRC</strong> — ошибки контрольной суммы</li>
          <li><strong>FEC</strong> — исправленные ошибки Forward Error Correction</li>
        </ul>
        <p className="dslports-show-note">
          Данные обновляются каждые 3 секунды.
        </p>
      </div>
    </div>
  );
}

export default DslportsShow;
