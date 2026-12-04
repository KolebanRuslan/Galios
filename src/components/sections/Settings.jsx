function Settings() {
  return (
    <div className="settings-section">
      <h2>System Settings</h2>
      <div className="settings-content">
        <div className="settings-group">
          <h3>General</h3>
          <div className="form-group">
            <label>Device Name</label>
            <input type="text" placeholder="Enter device name" />
          </div>
          <div className="form-group">
            <label>Time Zone</label>
            <select>
              <option>UTC</option>
              <option>Europe/Moscow</option>
              <option>America/New_York</option>
            </select>
          </div>
        </div>
        <div className="settings-group">
          <h3>Notifications</h3>
          <div className="form-group">
            <label>
              <input type="checkbox" />
              Email notifications
            </label>
          </div>
          <div className="form-group">
            <label>
              <input type="checkbox" />
              System alerts
            </label>
          </div>
        </div>
        <div className="settings-actions">
          <button className="btn-primary">Save Settings</button>
          <button className="btn-secondary">Reset to Defaults</button>
        </div>
      </div>
    </div>
  );
}

export default Settings;
