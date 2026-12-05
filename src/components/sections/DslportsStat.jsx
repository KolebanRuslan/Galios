import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';

function DslportsStat() {
  const [portsData, setPortsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    loadDslPortsStat();
    const intervalId = window.setInterval(loadDslPortsStat, 3000);
    return () => window.clearInterval(intervalId);
  }, []);

  const loadDslPortsStat = async () => {
    try {
      const response = await api.getDslportsStat();
      setPortsData(response.ports || []);
      setError(false);
    } catch (err) {
      console.error('Failed to load DSL ports statistics:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (value) => {
    if (!value && value !== '0') return '—';
    return value;
  };

  if (loading) {
    return (
      <div className="dslports-stat-section">
        <h2>Статистика портов DSL</h2>
        <p className="section-loading">Загрузка статистики DSL портов...</p>
      </div>
    );
  }

  if (error && !portsData.length) {
    return (
      <div className="dslports-stat-section">
        <h2>Статистика портов DSL</h2>
        <p className="section-error">Не удалось загрузить статистику DSL портов.</p>
      </div>
    );
  }

  return (
    <div className="dslports-stat-section">
      <div className="dslports-stat-header">
        <h2>Статистика портов DSL</h2>
      </div>

      {!portsData.length ? (
        <p className="section-loading">Нет данных о статистике DSL портов.</p>
      ) : (
        <div className="dslports-stat-table-wrapper">
          <table className="dslports-stat-table">
            <thead>
              <tr>
                <th>Порт</th>
                <th title="Connection Count">concnt</th>
                <th title="Connection Time">ctime</th>
                <th title="UAS Count">uascnt</th>
                <th title="Timestamp">time</th>
                <th title="CV Count">cvcnt</th>
                <th title="ES Count">escnt</th>
                <th title="SES Count">sescnt</th>
                <th title="LOSWS Count">loswscnt</th>
              </tr>
            </thead>
            <tbody>
              {portsData.map((record, index) => (
                <tr key={index}>
                  <td className="dslports-stat-table__port-name">DSL{index}</td>
                  <td className="dslports-stat-table__number">{formatNumber(record.concnt)}</td>
                  <td className="dslports-stat-table__number">{formatNumber(record.ctime)}</td>
                  <td className="dslports-stat-table__number">{formatNumber(record.uascnt)}</td>
                  <td className="dslports-stat-table__number">{formatNumber(record.time)}</td>
                  <td className="dslports-stat-table__number">{formatNumber(record.cvcnt)}</td>
                  <td className="dslports-stat-table__number">{formatNumber(record.escnt)}</td>
                  <td className="dslports-stat-table__number">{formatNumber(record.sescnt)}</td>
                  <td className="dslports-stat-table__number">{formatNumber(record.loswscnt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="dslports-stat-info">
        <p>
          <strong>Описание счётчиков:</strong>
        </p>
        <ul>
          <li><strong>concnt</strong> — Connection Count (количество подключений)</li>
          <li><strong>ctime</strong> — Connection Time (время подключения)</li>
          <li><strong>uascnt</strong> — Unavailable Seconds Count (количество секунд недоступности)</li>
          <li><strong>time</strong> — Timestamp (временная метка в UNIX формате)</li>
          <li><strong>cvcnt</strong> — Code Violation Count (количество нарушений кода)</li>
          <li><strong>escnt</strong> — Errored Seconds Count (количество секунд с ошибками)</li>
          <li><strong>sescnt</strong> — Severely Errored Seconds Count (количество секунд с серьёзными ошибками)</li>
          <li><strong>loswscnt</strong> — Loss of Signal Word Sync Count (количество потерь синхронизации сигнала)</li>
        </ul>
        <p className="dslports-stat-note">
          Данные обновляются каждые 3 секунды.
        </p>
      </div>
    </div>
  );
}

export default DslportsStat;
