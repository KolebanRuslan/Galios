import { useEffect, useState } from 'react';
import { supportsStatisticsMenuItem } from '../../scripts/constants.js';
import { formatBitRate, normalizePortTraffic } from '../../scripts/portTraffic.js';
import { api } from '../../services/api.js';
import PortsStat from './PortsStat.jsx';
import Monitors from './Monitors.jsx';
import DslportsShow from './DslportsShow.jsx';
import DslportsStat from './DslportsStat.jsx';
import VCT from './VCT.jsx';
import SFP from './SFP.jsx';

const PORT_HISTORY_LENGTH = 60;
const STATISTICS_TAB_STORAGE_KEY = 'galios.active-statistics-tab';

const statisticsMenuItems = (deviceModel) => [
  { id: 'stats', label: 'Stats' },
  { id: 'ports-stat', label: 'Ports stat' },
  { id: 'monitors', label: 'Monitors' },
  { id: 'dslports-show', label: 'Dslports show' },
  { id: 'dslports-stat', label: 'Dslports stat' },
  { id: 'vct', label: 'vct', requiresAdminPrivilege: true },
  { id: 'sfp', label: 'Параметры SFP' },
].filter((item) => supportsStatisticsMenuItem(item.id, deviceModel));

const getChartMaximum = (samples) => Math.max(
  1,
  ...samples.flatMap((sample) => [sample.incomingRate, sample.outgoingRate]),
);

const buildLinePath = (samples, rateKey, maximum) => {
  const firstSamplePosition = PORT_HISTORY_LENGTH - samples.length;
  const path = samples.map((sample, index) => {
    const x = ((firstSamplePosition + index) / (PORT_HISTORY_LENGTH - 1)) * 100;
    const y = 100 - Math.min(100, (sample[rateKey] / maximum) * 100);
    return `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
  })
  .join(' ');

  if (samples.length !== 1) return path;

  const sample = samples[0];
  const y = 100 - Math.min(100, (sample[rateKey] / maximum) * 100);
  return `M 98 ${y.toFixed(2)} L 100 ${y.toFixed(2)}`;
};

function PortTrafficCard({ port, expanded = false, onOpen, onClose }) {
  const incomingLoading = `${Number(port.incomingPercent.toFixed(2))}%`;
  const outgoingLoading = `${Number(port.outgoingPercent.toFixed(2))}%`;

  return (
    <article className="port-traffic-chart__port">
      <p className="port-traffic-chart__maximum">Макс.: {formatBitRate(port.maximumRate)}</p>
      <div className="port-traffic-chart__bars" aria-label={`${port.name}: входящая ${formatBitRate(port.incomingRate)}, загрузка ${incomingLoading}; исходящая ${formatBitRate(port.outgoingRate)}, загрузка ${outgoingLoading}`}>
        <div className="port-traffic-chart__bar-column">
          <span className="port-traffic-chart__value">{formatBitRate(port.incomingRate)}</span>
          <span className="port-traffic-chart__loading">{incomingLoading}</span>
          <span className="port-traffic-chart__track">
            <span className="port-traffic-chart__bar is-incoming" style={{ height: `${port.incomingPercent}%` }} />
          </span>
        </div>
        <div className="port-traffic-chart__bar-column">
          <span className="port-traffic-chart__value">{formatBitRate(port.outgoingRate)}</span>
          <span className="port-traffic-chart__loading">{outgoingLoading}</span>
          <span className="port-traffic-chart__track">
            <span className="port-traffic-chart__bar is-outgoing" style={{ height: `${port.outgoingPercent}%` }} />
          </span>
        </div>
      </div>
      <h4>{port.name}</h4>
      <button
        className="btn-success port-traffic-chart__action"
        type="button"
        onClick={() => (expanded ? onClose(port.id) : onOpen(port.id))}
      >
        {expanded ? 'Закрыть график' : 'График'}
      </button>
    </article>
  );
}

function PortTrafficLineChart({ port, samples }) {
  const maximum = getChartMaximum(samples);
  const incomingPath = buildLinePath(samples, 'incomingRate', maximum);
  const outgoingPath = buildLinePath(samples, 'outgoingRate', maximum);

  return (
    <div className="port-traffic-chart__line-chart">
      <div className="port-traffic-chart__line-chart-header">
        <h4>График {port.name}</h4>
        <span>Макс.: {formatBitRate(maximum)}</span>
      </div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={`История скорости порта ${port.name}; максимум ${formatBitRate(maximum)}`}>
        <line className="port-traffic-chart__line-grid" x1="0" y1="0" x2="100" y2="0" />
        <line className="port-traffic-chart__line-grid" x1="0" y1="50" x2="100" y2="50" />
        <line className="port-traffic-chart__line-grid" x1="0" y1="100" x2="100" y2="100" />
        <path className="port-traffic-chart__line is-incoming" d={incomingPath} />
        <path className="port-traffic-chart__line is-outgoing" d={outgoingPath} />
      </svg>
      <div className="port-traffic-chart__line-chart-scale" aria-hidden="true">
        <span>{formatBitRate(maximum)}</span>
        <span>0 бит/с</span>
      </div>
    </div>
  );
}

function Dashboard({ deviceInfo, user }) {
  const isAdmin = user?.['admin-privilege'];
  const availableMenuItems = statisticsMenuItems(deviceInfo?.version).filter(
    (item) => !item.requiresAdminPrivilege || isAdmin
  );
  const [activeTab, setActiveTab] = useState(() => {
    // При первой загрузке пытаемся восстановить из sessionStorage
    try {
      const storedTab = window.sessionStorage.getItem(STATISTICS_TAB_STORAGE_KEY);
      return storedTab || 'stats';
    } catch {
      return 'stats';
    }
  });
  const [portTraffic, setPortTraffic] = useState([]);
  const [portHistories, setPortHistories] = useState({});
  const [openPortIds, setOpenPortIds] = useState([]);
  const [closingPortIds, setClosingPortIds] = useState([]);
  const [returningPortIds, setReturningPortIds] = useState([]);
  const [isTrafficLoading, setIsTrafficLoading] = useState(true);
  const [trafficError, setTrafficError] = useState(false);

  // Сохраняем активную вкладку при каждом изменении
  useEffect(() => {
    try {
      window.sessionStorage.setItem(STATISTICS_TAB_STORAGE_KEY, activeTab);
    } catch {
      // The dashboard remains usable when browser storage is unavailable.
    }
  }, [activeTab]);

  // Валидируем активную вкладку после загрузки deviceInfo
  useEffect(() => {
    // Если deviceInfo еще не загружен, не делаем ничего
    if (!deviceInfo?.version) return;
    
    // Если текущая вкладка доступна в меню, оставляем её
    if (availableMenuItems.some((item) => item.id === activeTab)) return;

    // Если текущая вкладка недоступна для данного устройства, устанавливаем 'stats'
    setActiveTab('stats');
  }, [deviceInfo?.version]);

  useEffect(() => {
    if (activeTab !== 'stats') return undefined;

    let isMounted = true;
    let isRequestInProgress = false;
    const loadPortTraffic = async () => {
      if (isRequestInProgress) return;

      isRequestInProgress = true;
      try {
        const response = await api.getPackageCounts();
        if (!isMounted) return;

        const normalizedTraffic = normalizePortTraffic(response);
        setPortTraffic(normalizedTraffic);
        setPortHistories((previousHistories) => normalizedTraffic.reduce((histories, port) => {
          const previousSamples = previousHistories[port.id] || [];
          histories[port.id] = [
            ...previousSamples.slice(-(PORT_HISTORY_LENGTH - 1)),
            { incomingRate: port.incomingRate, outgoingRate: port.outgoingRate },
          ];
          return histories;
        }, {}));
        setTrafficError(false);
      } catch (error) {
        if (isMounted) setTrafficError(true);
      } finally {
        if (isMounted) setIsTrafficLoading(false);
        isRequestInProgress = false;
      }
    };

    setIsTrafficLoading(true);
    loadPortTraffic();
    const intervalId = window.setInterval(loadPortTraffic, 1000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, [activeTab]);

  useEffect(() => {
    if (!returningPortIds.length) return undefined;

    const timeoutId = window.setTimeout(() => setReturningPortIds([]), 460);
    return () => window.clearTimeout(timeoutId);
  }, [returningPortIds]);

  const openPortGraph = (portId) => {
    setOpenPortIds((previousPortIds) => (
      previousPortIds.includes(portId) ? previousPortIds : [...previousPortIds, portId]
    ));
  };

  const closePortGraph = (portId) => {
    setClosingPortIds((previousPortIds) => (
      previousPortIds.includes(portId) ? previousPortIds : [...previousPortIds, portId]
    ));
  };

  const finishClosingPortGraph = (event, portId) => {
    if (event.target !== event.currentTarget) return;

    setOpenPortIds((previousPortIds) => previousPortIds.filter((id) => id !== portId));
    setClosingPortIds((previousPortIds) => previousPortIds.filter((id) => id !== portId));
    setReturningPortIds((previousPortIds) => [...previousPortIds, portId]);
  };

  const openPorts = openPortIds
    .map((portId) => portTraffic.find((port) => port.id === portId))
    .filter(Boolean);
  const openPortIdSet = new Set(openPortIds);

  // Группируем порты по свичам
  const portsBySwitch = portTraffic.reduce((acc, port) => {
    const switchNum = port.switch ?? 0;
    if (!acc[switchNum]) acc[switchNum] = [];
    acc[switchNum].push(port);
    return acc;
  }, {});

  const switches = Object.keys(portsBySwitch).sort();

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
      {activeTab === 'stats' && (
        <div className="port-traffic-section">
          <h2>Статистика скорости портов</h2>
          
          {isTrafficLoading && !portTraffic.length ? (
            <p className="section-loading">Загрузка данных портов...</p>
          ) : trafficError && !portTraffic.length ? (
            <p className="section-error">Не удалось получить данные о скорости портов.</p>
          ) : !portTraffic.length ? (
            <p className="section-loading">Доступные порты не найдены.</p>
          ) : (
            <>
              {switches.map((switchNum) => {
                const switchPorts = portsBySwitch[switchNum] || [];
                const visibleSwitchPorts = switchPorts.filter((port) => !openPortIdSet.has(port.id));
                const openSwitchPorts = openPorts.filter((port) => port.switch === Number(switchNum));
                
                return (
                  <section key={switchNum} className="port-traffic-chart" aria-labelledby={`port-traffic-title-${switchNum}`}>
                    <div className="port-traffic-chart__header">
                      <div>
                        <h3 id={`port-traffic-title-${switchNum}`}>Switch {switchNum}</h3>
                        <p>Данные обновляются каждую секунду.</p>
                      </div>
                      <div className="port-traffic-chart__legend" aria-label="Обозначения графика">
                        <span><i className="is-incoming" />Входящая</span>
                        <span><i className="is-outgoing" />Исходящая</span>
                      </div>
                    </div>

                    <div className="port-traffic-chart__ports">
                      {visibleSwitchPorts.map((port) => (
                        <div className={returningPortIds.includes(port.id) ? 'port-traffic-chart__grid-item is-returning' : 'port-traffic-chart__grid-item'} key={port.id}>
                          <PortTrafficCard port={port} onOpen={openPortGraph} />
                        </div>
                      ))}
                    </div>

                    {openSwitchPorts.length > 0 && (
                      <div className="port-traffic-chart__expanded-ports">
                        {openSwitchPorts.map((port) => {
                          const isClosing = closingPortIds.includes(port.id);
                          return (
                            <section
                              className={isClosing ? 'port-traffic-chart__expanded-port is-closing' : 'port-traffic-chart__expanded-port'}
                              key={port.id}
                              onAnimationEnd={(event) => isClosing && finishClosingPortGraph(event, port.id)}
                            >
                              <PortTrafficCard port={port} expanded onClose={closePortGraph} />
                              <PortTrafficLineChart port={port} samples={portHistories[port.id] || []} />
                            </section>
                          );
                        })}
                      </div>
                    )}
                  </section>
                );
              })}
            </>
          )}
        </div>
      )}
      {activeTab === 'ports-stat' && <PortsStat user={user} />}
      {activeTab === 'monitors' && <Monitors user={user} />}
      {activeTab === 'sfp' && <SFP user={user} />}
      {activeTab === 'dslports-show' && <DslportsShow />}
      {activeTab === 'dslports-stat' && <DslportsStat user={user} />}
      {activeTab === 'vct' && <VCT user={user} />}
    </div>
  );
}

export default Dashboard;
