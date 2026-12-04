import { useState, useEffect } from 'react';
import { api } from '../../services/api';

function Network() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNetworkConfig();
  }, []);

  const loadNetworkConfig = async () => {
    try {
      const data = await api.get('/network');
      setConfig(data);
    } catch (error) {
      console.error('Failed to load network config:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="section-loading">Loading network configuration...</div>;
  }

  return (
    <div className="network-section">
      <h2>Network Configuration</h2>
      <div className="config-form">
        <div className="form-group">
          <label>IP Address</label>
          <input type="text" value={config?.ipAddress || ''} readOnly />
        </div>
        <div className="form-group">
          <label>Subnet Mask</label>
          <input type="text" value={config?.subnetMask || ''} readOnly />
        </div>
        <div className="form-group">
          <label>Gateway</label>
          <input type="text" value={config?.gateway || ''} readOnly />
        </div>
        <div className="form-group">
          <label>DNS Server</label>
          <input type="text" value={config?.dns || ''} readOnly />
        </div>
        <button className="btn-primary">Edit Configuration</button>
      </div>
    </div>
  );
}

export default Network;
