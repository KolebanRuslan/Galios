import { useEffect, useState } from 'react';
import deviceImage from '../../images/device.png';

function Sidebar({ menu, activeSection, onSectionChange }) {
  const [isImageOpen, setIsImageOpen] = useState(false);

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setIsImageOpen(false);
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);

  return (
    <>
      <aside className="app-sidebar">
        <div className="sidebar-device">
          <button
            className="device-preview-button"
            type="button"
            onClick={() => setIsImageOpen(true)}
            aria-haspopup="dialog"
            aria-label="Открыть изображение устройства"
          >
            <img src={deviceImage} alt="Устройство" />
          </button>
        </div>
        <nav className="sidebar-nav" aria-label="Основное меню">
          <ul className="menu-list">
            {menu.map((item) => (
              <li
                key={item.id}
                className={`menu-item ${activeSection === item.id ? 'active' : ''}`}
              >
                <button
                  className="menu-button"
                  type="button"
                  onClick={() => onSectionChange(item.id)}
                  aria-current={activeSection === item.id ? 'page' : undefined}
                >
                  <span className="menu-label">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      {isImageOpen && (
        <div className="device-image-modal" role="presentation" onMouseDown={() => setIsImageOpen(false)}>
          <div
            className="device-image-modal__content"
            role="dialog"
            aria-modal="true"
            aria-label="Изображение устройства"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button className="modal-close-button" type="button" onClick={() => setIsImageOpen(false)} aria-label="Закрыть">
              ×
            </button>
            <img src={deviceImage} alt="Устройство в исходном размере" />
          </div>
        </div>
      )}
    </>
  );
}

export default Sidebar;
