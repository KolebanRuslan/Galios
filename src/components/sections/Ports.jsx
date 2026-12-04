import { useState, useEffect } from 'react';
import { api } from '../../services/api';

function Ports() {
  const [ports, setPorts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPorts();
  }, []);

  const loadPorts = async () => {
    try {
      const data = await api.get('/ports');
      setPorts(data);
    } catch (error) {
      console.error('Failed to load ports:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="section-loading">Loading ports...</div>;
  }

  return (
    <div className="ports-section">
      <h2>Port Management</h2>
      <div className="ports-table">
        <table>
          <thead>
            <tr>
              <th>Port</th>
              <th>Status</th>
              <th>Speed</th>
              <th>Type</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {ports.map((port) => (
              <tr key={port.id}>
                <td>{port.name}</td>
                <td>
                  <span className={`status-badge status-${port.status}`}>
                    {port.status}
                  </span>
                </td>
                <td>{port.speed}</td>
                <td>{port.type}</td>
                <td>
                  <button className="btn-small">Configure</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Ports;
