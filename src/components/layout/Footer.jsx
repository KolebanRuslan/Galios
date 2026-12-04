function Footer({ deviceInfo }) {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="app-footer">
      <div className="footer-content">
        <div className="footer-left">
          <span className="copyright">
            © {currentYear} Device Management System
          </span>
        </div>
        <div className="footer-center">
          {deviceInfo && (
            <span className="device-status">
              {deviceInfo.serialNumber && `S/N: ${deviceInfo.serialNumber}`}
            </span>
          )}
        </div>
        <div className="footer-right">
          {deviceInfo && deviceInfo.firmwareVersion && (
            <span className="version">
              {deviceInfo.firmwareVersion}
            </span>
          )}
        </div>
      </div>
    </footer>
  );
}

export default Footer;
