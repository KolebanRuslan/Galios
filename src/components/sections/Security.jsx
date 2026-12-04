function Security() {
  return (
    <div className="security-section">
      <h2>Security Settings</h2>
      <div className="security-content">
        <div className="security-card">
          <h3>Firewall</h3>
          <p>Configure firewall rules and access control</p>
          <button className="btn-primary">Configure Firewall</button>
        </div>
        <div className="security-card">
          <h3>SSL/TLS Certificates</h3>
          <p>Manage SSL certificates and encryption</p>
          <button className="btn-primary">Manage Certificates</button>
        </div>
        <div className="security-card">
          <h3>Access Control</h3>
          <p>Configure user permissions and access policies</p>
          <button className="btn-primary">Manage Access</button>
        </div>
      </div>
    </div>
  );
}

export default Security;
