import { useState, useEffect } from 'react';
import { api } from '../../services/api';

function System() {
  const [systemInfo, setSystemInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSystemInfo();
  }, []);

  const loadSystemInfo = async () => {
    try {
      const data = await api.get('/system');
      setSystemInfo(data);
    } catch (error) {
      console.error('Failed to load system info:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="section-loading">Loading system information...</div>;
  }

  return (
    <div className="system-section">
      <h2>System Information</h2>
      <div className="system-info">
        <div className="info-group">
          <h3>Hardware</h3>
          <dl>
            <dt>CPU:</dt>
            <dd>{systemInfo?.cpu || 'Unknown'}</dd>
            <dt>Memory:</dt>
            <dd>{systemInfo?.memory || 'Unknown'}</dd>
            <dt>Storage:</dt>
            <dd>{systemInfo?.storage || 'Unknown'}</dd>
          </dl>
        </div>
        <div className="info-group">
          <h3>Software</h3>
          <dl>
            <dt>OS Version:</dt>
            <dd>{systemInfo?.osVersion || 'Unknown'}</dd>
            <dt>Kernel:</dt>
            <dd>{systemInfo?.kernel || 'Unknown'}</dd>
            <dt>Uptime:</dt>
            <dd>{systemInfo?.uptime || 'Unknown'}</dd>
          </dl>
        </div>
      </div>
      <div className="system-actions">
        <button className="btn-warning">Reboot System</button>
        <button className="btn-danger">Shutdown System</button>
      </div>
    </div>
  );
}

export default System;
