import { useState } from 'react';
import { api } from '../../services/api.js';

/**
 * VCT (Virtual Cable Test) компонент для диагностики кабелей
 */
function VCT({ user }) {
  const [selectedPort, setSelectedPort] = useState('');
  const [testResult, setTestResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const isAdmin = user?.['admin-privilege'];

  // Список портов, поддерживающих VCT (обычно это Ethernet порты)
  const availablePorts = [
    'ge1', 'ge2', 'ge3', 'ge4', 'ge5', 'ge6', 'ge7', 'ge8',
    'ge9', 'ge10', 'ge11', 'ge12', 'ge13', 'ge14', 'ge15', 'ge16'
  ];

  const handleRunTest = async () => {
    if (!selectedPort) {
      setError('Выберите порт для тестирования');
      return;
    }

    setLoading(true);
    setError(null);
    setTestResult(null);

    try {
      const response = await api.getVctStatus(selectedPort);
      setTestResult({
        port: selectedPort,
        cable: response.cable || [],
        timestamp: new Date()
      });
    } catch (err) {
      console.error('VCT test failed:', err);
      setError('Не удалось выполнить тест кабеля. Проверьте подключение.');
    } finally {
      setLoading(false);
    }
  };

  const handleClearResults = () => {
    setTestResult(null);
    setError(null);
  };

  const parseTestResult = (cableInfo) => {
    if (!Array.isArray(cableInfo) || cableInfo.length === 0) {
      return { status: 'unknown', pairs: [] };
    }

    // Если порт выключен
    if (cableInfo[0] === 'port is off') {
      return { status: 'off', pairs: [] };
    }

    // Парсим результаты для каждой пары
    const pairs = cableInfo.map((line) => {
      const match = line.match(/\[\s*([A-Z]):\s*pins\s+([\d-]+)\s*\]\s*(\w+)(?:\s*:\s*length\s*=\s*([\d.]+)m)?/i);
      if (match) {
        const [, pair, pins, status, length] = match;
        return {
          pair,
          pins,
          status: status.toUpperCase(),
          length: length ? parseFloat(length) : null
        };
      }
      return null;
    }).filter(Boolean);

    const allOk = pairs.every((pair) => pair.status === 'OK');
    return {
      status: allOk ? 'ok' : 'issue',
      pairs
    };
  };

  if (!isAdmin) {
    return (
      <div className="vct-section">
        <h2>VCT (Virtual Cable Test)</h2>
        <p className="section-error">
          Для использования VCT необходимы права администратора.
        </p>
      </div>
    );
  }

  return (
    <div className="vct-section">
      <h2>VCT (Virtual Cable Test)</h2>
      <p className="section-description">
        Диагностика кабельных соединений для Ethernet портов. 
        Тест позволяет проверить целостность кабеля и определить длину.
      </p>

      <div className="vct-controls">
        <div className="vct-port-select">
          <label htmlFor="vct-port-select">
            Выберите порт для тестирования:
          </label>
          <select
            id="vct-port-select"
            value={selectedPort}
            onChange={(e) => setSelectedPort(e.target.value)}
            disabled={loading}
            className="vct-select"
          >
            <option value="">-- Выберите порт --</option>
            {availablePorts.map((port) => (
              <option key={port} value={port}>
                {port}
              </option>
            ))}
          </select>
        </div>

        <div className="vct-actions">
          <button
            type="button"
            onClick={handleRunTest}
            disabled={!selectedPort || loading}
            className="button button-primary"
          >
            {loading ? 'Тестирование...' : 'Запустить тест'}
          </button>
          {testResult && (
            <button
              type="button"
              onClick={handleClearResults}
              disabled={loading}
              className="button button-secondary"
            >
              Очистить результаты
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="vct-error">
          <p className="section-error">{error}</p>
        </div>
      )}

      {testResult && (
        <div className="vct-results">
          <h3>Результаты теста для порта {testResult.port}</h3>
          <p className="vct-timestamp">
            Время тестирования: {testResult.timestamp.toLocaleString('ru-RU')}
          </p>

          {(() => {
            const parsed = parseTestResult(testResult.cable);

            if (parsed.status === 'off') {
              return (
                <div className="vct-status vct-status-off">
                  <strong>Статус:</strong> Порт выключен
                  <p>Включите порт для проведения теста.</p>
                </div>
              );
            }

            if (parsed.status === 'unknown') {
              return (
                <div className="vct-status vct-status-unknown">
                  <strong>Статус:</strong> Не удалось определить
                </div>
              );
            }

            return (
              <>
                <div className={`vct-status vct-status-${parsed.status}`}>
                  <strong>Общий статус:</strong>{' '}
                  {parsed.status === 'ok' ? '✓ ОК' : '⚠ Обнаружены проблемы'}
                </div>

                <table className="vct-pairs-table">
                  <thead>
                    <tr>
                      <th>Пара</th>
                      <th>Контакты</th>
                      <th>Статус</th>
                      <th>Длина кабеля</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsed.pairs.map((pair) => (
                      <tr key={pair.pair} className={pair.status === 'OK' ? 'pair-ok' : 'pair-issue'}>
                        <td>{pair.pair}</td>
                        <td>pins {pair.pins}</td>
                        <td>
                          <span className={`status-badge status-${pair.status.toLowerCase()}`}>
                            {pair.status === 'OK' ? '✓ ' : '⚠ '}
                            {pair.status}
                          </span>
                        </td>
                        <td>{pair.length ? `${pair.length} м` : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            );
          })()}

          <div className="vct-raw-data">
            <details>
              <summary>Показать необработанные данные</summary>
              <pre>{JSON.stringify(testResult.cable, null, 2)}</pre>
            </details>
          </div>
        </div>
      )}

      {!testResult && !error && !loading && (
        <div className="vct-placeholder">
          <p>Выберите порт и нажмите "Запустить тест" для диагностики кабеля.</p>
        </div>
      )}
    </div>
  );
}

export default VCT;
