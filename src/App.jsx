import { useState, useEffect, useRef } from 'react';
import LoginScreen from './components/layout/LoginScreen.jsx';
import Header from './components/layout/Header.jsx';
import Sidebar from './components/layout/Sidebar.jsx';
import Footer from './components/layout/Footer.jsx';
import SectionRenderer from './components/sections/SectionRenderer.jsx';
import { api } from './services/api.js';
import { menuConfig } from './config/routes.js';

const USER_STORAGE_KEY = 'galios.current-user';
const SECTION_STORAGE_KEY = 'galios.active-section';
const STATISTICS_TAB_STORAGE_KEY = 'galios.active-statistics-tab';
const SESSION_EXPIRY_STORAGE_KEY = 'galios.session-expires-at';
const SESSION_TIMEOUT = 15 * 60 * 1000;

const readStoredSession = () => {
  try {
    const storedUser = JSON.parse(window.sessionStorage.getItem(USER_STORAGE_KEY) || 'null');
    const expiresAt = Number(window.sessionStorage.getItem(SESSION_EXPIRY_STORAGE_KEY));

    if (typeof storedUser?.login !== 'string' || !storedUser.login || !Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
      window.sessionStorage.removeItem(USER_STORAGE_KEY);
      window.sessionStorage.removeItem(SESSION_EXPIRY_STORAGE_KEY);
      return null;
    }

    return { user: storedUser, expiresAt };
  } catch {
    return null;
  }
};

const readStoredSection = () => {
  try {
    return window.sessionStorage.getItem(SECTION_STORAGE_KEY) || 'statistics';
  } catch {
    return 'statistics';
  }
};

const saveToSession = (key, value) => {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // The application remains usable when browser storage is unavailable.
  }
};

const removeFromSession = (key) => {
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // The application remains usable when browser storage is unavailable.
  }
};

function App() {
  const [session, setSession] = useState(readStoredSession);
  const user = session?.user || null;
  const [deviceInfo, setDeviceInfo] = useState(null);
  const [activeSection, setActiveSection] = useState(readStoredSection);
  const [loading, setLoading] = useState(false);
  const [authState, setAuthState] = useState(() => (session ? 'app' : 'login'));
  const transitionTimer = useRef(null);

  useEffect(() => () => window.clearTimeout(transitionTimer.current), []);

  const clearSession = () => {
    setSession(null);
    setDeviceInfo(null);
    setActiveSection('statistics');
    removeFromSession(USER_STORAGE_KEY);
    removeFromSession(SECTION_STORAGE_KEY);
    removeFromSession(STATISTICS_TAB_STORAGE_KEY);
    removeFromSession(SESSION_EXPIRY_STORAGE_KEY);
    setAuthState('login');
  };

  const handleLogout = () => {
    clearSession();
    api.logout().catch((error) => console.error('Logout failed:', error));
  };

  useEffect(() => {
    if (!session) return undefined;

    let lastActivityAt = 0;
    const resetSessionTimer = () => {
      const now = Date.now();
      if (now - lastActivityAt < 1000) return;

      lastActivityAt = now;
      const expiresAt = now + SESSION_TIMEOUT;
      saveToSession(SESSION_EXPIRY_STORAGE_KEY, String(expiresAt));
      setSession((currentSession) => currentSession && { ...currentSession, expiresAt });
    };
    const activityEvents = ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'scroll', 'change'];

    activityEvents.forEach((eventName) => window.addEventListener(eventName, resetSessionTimer, { passive: true }));
    return () => activityEvents.forEach((eventName) => window.removeEventListener(eventName, resetSessionTimer));
  }, [session?.user.login]);

  useEffect(() => {
    if (!session) return undefined;

    const timeout = window.setTimeout(handleLogout, Math.max(0, session.expiresAt - Date.now()));
    return () => window.clearTimeout(timeout);
  }, [session?.expiresAt]);

  // Загрузка информации об устройстве после логина
  useEffect(() => {
    if (user && !deviceInfo) {
      loadDeviceInfo();
    }
  }, [user]);

  const loadDeviceInfo = async () => {
    setLoading(true);
    try {
      const data = await api.getDeviceInfo();
      setDeviceInfo(data);
    } catch (error) {
      console.error('Failed to load device info:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (credentials) => {
    try {
      const response = await api.login(credentials);

      if (!response.done) {
        throw new Error('Неверный логин или пароль');
      }

      const authenticatedUser = {
        login: credentials.login,
        privilege: response.privilege,
        role: response.role || response.privilege,
        'admin-privilege': response.privilege === 'admin',
      };

      setAuthState('leaving');
      transitionTimer.current = window.setTimeout(() => {
        const expiresAt = Date.now() + SESSION_TIMEOUT;
        saveToSession(USER_STORAGE_KEY, JSON.stringify(authenticatedUser));
        saveToSession(SESSION_EXPIRY_STORAGE_KEY, String(expiresAt));
        setSession({ user: authenticatedUser, expiresAt });
        setAuthState('app');
      }, 320);

      return true;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const handleSectionChange = (sectionId) => {
    setActiveSection(sectionId);
    saveToSession(SECTION_STORAGE_KEY, sectionId);
  };

  const updateDeviceName = (newName) => {
    setDeviceInfo(prev => prev ? { ...prev, name: newName } : prev);
  };

  // Экран логина
  if (authState !== 'app') {
    return <LoginScreen onLogin={handleLogin} isLeaving={authState === 'leaving'} />;
  }

  // Получаем доступные текущему пользователю разделы для типа устройства.
  const menu = deviceInfo
    ? (menuConfig[deviceInfo.type] || []).filter(
      (item) => !item.requiresAdminPrivilege || user?.['admin-privilege'],
    )
    : [];

  return (
    <div className="app app-enter">
        <Header 
          user={user} 
          deviceInfo={deviceInfo} 
          sessionExpiresAt={session?.expiresAt}
          onLogout={handleLogout}
      />
      <div className="main-content">
        <Sidebar 
          menu={menu}
          activeSection={activeSection}
          onSectionChange={handleSectionChange}
        />
        <main className="content">
          <SectionRenderer 
            sectionId={activeSection}
            deviceInfo={deviceInfo}
            user={user}
            onDeviceNameUpdate={updateDeviceName}
          />
        </main>
      </div>
      <Footer deviceInfo={deviceInfo} />
    </div>
  );
}

export default App;
