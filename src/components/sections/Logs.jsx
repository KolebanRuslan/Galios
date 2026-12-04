import { useState, useEffect } from 'react';
import { api } from '../../services/api';

function Logs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadLogs();
  }, [filter]);

  const loadLogs = async () => {
    try {
      const data = await api.get(`/logs?filter=${filter}`);
      setLogs(data);
    } catch (error) {
      console.error('Failed to load logs:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="section-loading">Loading logs...</div>;
  }

  return (
    <div className="logs-section">
      <h2>System Logs</h2>
      <div className="logs-controls">
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All Logs</option>
          <option value="error">Errors</option>
          <option value="warning">Warnings</option>
          <option value="info">Info</option>
        </select>
        <button className="btn-secondary" onClick={loadLogs}>Refresh</button>
        <button className="btn-secondary">Clear Logs</button>
      </div>
      <div className="logs-container">
        <table className="logs-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Level</th>
              <th>Message</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log, index) => (
              <tr key={index} className={`log-${log.level}`}>
                <td>{log.timestamp}</td>
                <td>
                  <span className={`level-badge level-${log.level}`}>
                    {log.level}
                  </span>
                </td>
                <td>{log.message}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Logs;
