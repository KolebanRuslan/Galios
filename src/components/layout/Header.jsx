import { useEffect, useState } from 'react';
import { api } from '../../services/api';

const formatSessionTime = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = String(seconds % 60).padStart(2, '0');
  return `${minutes}:${remainingSeconds}`;
};

function Header({ user, deviceInfo, sessionExpiresAt, onLogout }) {
  const [isConnected, setIsConnected] = useState(false);
  const [remainingSessionSeconds, setRemainingSessionSeconds] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const checkConnection = async () => {
      const connected = await api.checkConnection();
      if (isMounted) setIsConnected(connected);
    };

    checkConnection();
    const intervalId = window.setInterval(checkConnection, 6000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    const updateSessionTimer = () => {
      setRemainingSessionSeconds(Math.max(0, Math.ceil((sessionExpiresAt - Date.now()) / 1000)));
    };

    updateSessionTimer();
    const intervalId = window.setInterval(updateSessionTimer, 1000);
    return () => window.clearInterval(intervalId);
  }, [sessionExpiresAt]);

  return (
    <header className="app-header">
        <div className="header-left">
          <div className="device-info">
          <h1>
            {deviceInfo?.version || 'Управление устройством'}
            {deviceInfo?.name && <span className="device-name">Name: {deviceInfo.name}</span>}
          </h1>
          {deviceInfo?.serialNumber && <span className="device-model">S/N: {deviceInfo.serialNumber}</span>}
          </div>
      </div>
      <div className="header-right">
        {user && (
          <>
            <div className="user-info">
              <span className="user-name">{user.login}</span>
              <span className="user-role">{user['admin-privilege'] ? 'Администратор' : 'Пользователь'}</span>
            </div>
            <button className="logout-button" onClick={onLogout}>
              Выйти
            </button>
            <span className="session-timer">Таймер: {formatSessionTime(remainingSessionSeconds)}</span>
          </>
        )}
        <div className="connection-indicator">
          <span className={`connection-status ${isConnected ? 'is-connected' : 'is-disconnected'}`}>
            {isConnected ? 'Подключено' : 'Не подключено'}
          </span>
        </div>
      </div>
    </header>
  );
}

export default Header;
