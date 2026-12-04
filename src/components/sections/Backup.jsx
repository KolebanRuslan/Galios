import { useState } from 'react';
import { api } from '../../services/api';

function Backup() {
  const [backups, setBackups] = useState([]);
  const [creating, setCreating] = useState(false);

  const createBackup = async () => {
    setCreating(true);
    try {
      await api.post('/backup/create');
      // Reload backups list
      const data = await api.get('/backup/list');
      setBackups(data);
    } catch (error) {
      console.error('Failed to create backup:', error);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="backup-section">
      <h2>Backup & Restore</h2>
      <div className="backup-controls">
        <button 
          className="btn-primary" 
          onClick={createBackup}
          disabled={creating}
        >
          {creating ? 'Creating Backup...' : 'Create Backup'}
        </button>
        <button className="btn-secondary">Restore from Backup</button>
      </div>
      <div className="backup-list">
        <h3>Available Backups</h3>
        {backups.length === 0 ? (
          <p>No backups available</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Size</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {backups.map((backup) => (
                <tr key={backup.id}>
                  <td>{backup.date}</td>
                  <td>{backup.size}</td>
                  <td>
                    <button className="btn-small">Restore</button>
                    <button className="btn-small">Download</button>
                    <button className="btn-small btn-danger">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Backup;
