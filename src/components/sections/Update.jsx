import { useState } from 'react';
import { api } from '../../services/api';

function Update() {
  const [updateInfo, setUpdateInfo] = useState(null);
  const [checking, setChecking] = useState(false);
  const [updating, setUpdating] = useState(false);

  const checkForUpdates = async () => {
    setChecking(true);
    try {
      const data = await api.get('/update/check');
      setUpdateInfo(data);
    } catch (error) {
      console.error('Failed to check for updates:', error);
    } finally {
      setChecking(false);
    }
  };

  const installUpdate = async () => {
    setUpdating(true);
    try {
      await api.post('/update/install');
      alert('Update installed successfully. System will reboot.');
    } catch (error) {
      console.error('Failed to install update:', error);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="update-section">
      <h2>Firmware Update</h2>
      <div className="update-controls">
        <button 
          className="btn-primary" 
          onClick={checkForUpdates}
          disabled={checking}
        >
          {checking ? 'Checking...' : 'Check for Updates'}
        </button>
      </div>
      {updateInfo && (
        <div className="update-info">
          {updateInfo.available ? (
            <>
              <h3>Update Available</h3>
              <dl>
                <dt>Current Version:</dt>
                <dd>{updateInfo.currentVersion}</dd>
                <dt>New Version:</dt>
                <dd>{updateInfo.newVersion}</dd>
                <dt>Release Date:</dt>
                <dd>{updateInfo.releaseDate}</dd>
                <dt>Size:</dt>
                <dd>{updateInfo.size}</dd>
              </dl>
              <div className="update-notes">
                <h4>Release Notes</h4>
                <p>{updateInfo.notes}</p>
              </div>
              <button 
                className="btn-primary" 
                onClick={installUpdate}
                disabled={updating}
              >
                {updating ? 'Installing...' : 'Install Update'}
              </button>
            </>
          ) : (
            <p className="update-status">Your firmware is up to date.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default Update;
