import Dashboard from './Dashboard';
import Ports from './Ports';
import Network from './Network';
import Users from './Users';
import Monitors from './Monitors';
import DslportsShow from './DslportsShow';
import SFP from './SFP';
import Switches from './Switches';

const sectionComponents = {
  statistics: Dashboard,
  network: Network,
  'network-ports': Ports,
  switches: Switches,
  users: Users,
  monitors: Monitors,
  'dslports-show': DslportsShow,
  sfp: SFP,
};

const sectionTitles = {
  'poe-monitor': 'POE (PSE) и монитор устройства',
  'redundancy-stp': 'Кольца/Резервирование/STP',
  'sensors-signals': 'Датчики/Сигналы',
  power: 'Питание',
  service: 'Сервис',
};

function SectionRenderer({ sectionId, deviceInfo, user, onDeviceNameUpdate }) {
  const SectionComponent = sectionComponents[sectionId];

  if (sectionTitles[sectionId]) {
    return (
      <div className="section-container">
        <div className="section-placeholder">
          <h2>{sectionTitles[sectionId]}</h2>
          <p>Раздел будет доступен в следующем этапе разработки.</p>
        </div>
      </div>
    );
  }

  if (!SectionComponent) {
    return (
      <div className="section-container">
        <div className="section-error">
          <h2>Раздел не найден</h2>
          <p>Раздел «{sectionId}» не существует.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="section-container">
      <SectionComponent 
        deviceInfo={deviceInfo} 
        user={user} 
        onDeviceNameUpdate={onDeviceNameUpdate}
      />
    </div>
  );
}

export default SectionRenderer;
