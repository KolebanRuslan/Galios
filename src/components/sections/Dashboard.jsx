import { useState } from 'react';
import { supportsStatisticsMenuItem } from '../../scripts/constants.js';

const statisticsMenuItems = [
  { id: 'stats', label: 'Stats' },
  { id: 'ports-stat', label: 'Ports stat' },
  { id: 'monitors', label: 'Monitors' },
  { id: 'dslports-show', label: 'Dslports show' },
  { id: 'dslports-stat', label: 'Dslports stat' },
  { id: 'vct', label: 'vct' },
  { id: 'sfp-parameters', label: 'Параметры SFP' },
];

function Dashboard({ deviceInfo }) {
  const [activeTab, setActiveTab] = useState('stats');
  const availableMenuItems = statisticsMenuItems.filter((item) => (
    supportsStatisticsMenuItem(item.id, deviceInfo?.version)
  ));

  return (
    <div className="dashboard-section">
      <h2>Статистика</h2>
      <div className="device-details">
        <h3>Информация об устройстве</h3>
        <dl>
          <dt>Модель:</dt>
          <dd>{deviceInfo?.version || 'Неизвестно'}</dd>
          <dt>Серийный номер:</dt>
          <dd>{deviceInfo?.serialNumber || 'Неизвестно'}</dd>
          <dt>Версия прошивки:</dt>
          <dd>{deviceInfo?.firmwareVersion || 'Неизвестно'}</dd>
        </dl>
      </div>
      <nav className="statistics-menu" aria-label="Разделы статистики">
        <ul>
          {availableMenuItems.map((item) => (
            <li key={item.id}>
              <button
                className={activeTab === item.id ? 'is-active' : undefined}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={activeTab === item.id ? 'page' : undefined}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

export default Dashboard;
