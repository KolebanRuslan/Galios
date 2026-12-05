import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';

const parseValue = (value) => {
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null) {
    return value.actual || '-';
  }
  return String(value);
};

const getStatusClass = (value) => {
  if (typeof value === 'object' && value !== null && value.status) {
    return value.status === 'OK' ? 'status-ok' : 'status-warning';
  }
  return '';
};

function SFP() {
  const [sfpData, setSfpData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadSfpData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await api.getSfpStat();
        setSfpData(response.sfp || []);
      } catch (err) {
        console.error('Failed to load SFP data:', err);
        setError('Не удалось загрузить данные SFP');
      } finally {
        setIsLoading(false);
      }
    };

    loadSfpData();
    const intervalId = setInterval(loadSfpData, 5000);

    return () => clearInterval(intervalId);
  }, []);

  if (isLoading && sfpData.length === 0) {
    return <div className="section-loading">Загрузка данных SFP...</div>;
  }

  if (error) {
    return <div className="section-error">{error}</div>;
  }

  if (sfpData.length === 0) {
    return <div className="section-empty">Нет данных SFP</div>;
  }

  return (
    <div className="parameters-sfp">
      <h2>Параметры SFP</h2>
      
      <div className="sfp-ports">
        {sfpData.map((port) => (
          <div key={`${port.switch}-${port.port}`} className="sfp-port-card">
            <div className="sfp-port-header">
              <h3>{port.port}</h3>
              <span className={`sfp-state sfp-state-${port.state.toLowerCase().replace(/_/g, '-')}`}>
                {port.state}
              </span>
            </div>

            <div className="sfp-port-info">
              <div className="sfp-info-row">
                <span className="sfp-label">Тип:</span>
                <span className="sfp-value">{port.type}</span>
              </div>

              {port.state === 'UP' && (
                <>
                  {port['SFP_TEMP (C)'] && (
                    <div className="sfp-info-row">
                      <span className="sfp-label">Температура (°C):</span>
                      <span className={`sfp-value ${getStatusClass(port['SFP_TEMP (C)'])}`}>
                        {parseValue(port['SFP_TEMP (C)'])}
                      </span>
                    </div>
                  )}

                  {port['SFP_POW_RX (dBm)'] && (
                    <div className="sfp-info-row">
                      <span className="sfp-label">Мощность RX (dBm):</span>
                      <span className={`sfp-value ${getStatusClass(port['SFP_POW_RX (dBm)'])}`}>
                        {parseValue(port['SFP_POW_RX (dBm)'])}
                      </span>
                    </div>
                  )}

                  {port['SFP_POW_TX (dBm)'] && (
                    <div className="sfp-info-row">
                      <span className="sfp-label">Мощность TX (dBm):</span>
                      <span className={`sfp-value ${getStatusClass(port['SFP_POW_TX (dBm)'])}`}>
                        {parseValue(port['SFP_POW_TX (dBm)'])}
                      </span>
                    </div>
                  )}

                  {port['SFP_BIAS (mA)'] && (
                    <div className="sfp-info-row">
                      <span className="sfp-label">Ток смещения (mA):</span>
                      <span className={`sfp-value ${getStatusClass(port['SFP_BIAS (mA)'])}`}>
                        {parseValue(port['SFP_BIAS (mA)'])}
                      </span>
                    </div>
                  )}

                  {port['SFP_VCC (mV)'] && (
                    <div className="sfp-info-row">
                      <span className="sfp-label">Напряжение (mV):</span>
                      <span className={`sfp-value ${getStatusClass(port['SFP_VCC (mV)'])}`}>
                        {parseValue(port['SFP_VCC (mV)'])}
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .sfp-ports {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
          gap: 20px;
        }

        .sfp-port-card {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 20px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }

        .sfp-port-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
          padding-bottom: 12px;
          border-bottom: 2px solid #f0f0f0;
        }

        .sfp-port-header h3 {
          margin: 0;
          font-size: 20px;
          color: #2c3e50;
          font-weight: 600;
        }

        .sfp-state {
          padding: 4px 12px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
        }

        .sfp-state-up {
          background: #d4edda;
          color: #155724;
        }

        .sfp-state-no-sfp {
          background: #f8f9fa;
          color: #6c757d;
        }

        .sfp-state-down {
          background: #f8d7da;
          color: #721c24;
        }

        .sfp-port-info {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .sfp-info-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 0;
        }

        .sfp-label {
          font-size: 14px;
          color: #666;
          font-weight: 500;
        }

        .sfp-value {
          font-size: 14px;
          color: #333;
          font-weight: 600;
          font-family: 'Courier New', monospace;
        }

        .sfp-value.status-ok {
          color: #28a745;
        }

        .sfp-value.status-warning {
          color: #dc3545;
          font-weight: 700;
        }

        .section-loading,
        .section-error,
        .section-empty {
          padding: 40px;
          text-align: center;
          color: #666;
          font-size: 16px;
        }

        .section-error {
          color: #dc3545;
        }

        @media (max-width: 768px) {
          .sfp-ports {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

export default SFP;
