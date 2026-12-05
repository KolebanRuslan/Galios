# Galios - Device Management SPA

Single-page application for device management built with React, Vite, and Stylus.

## Features

- ✅ One-page application (no React Router)
- ✅ Authentication with login screen
- ✅ Dynamic sidebar menu based on device type (DeviceTypeA/B/C)
- ✅ Mock backend for development
- ✅ Production build outputs exactly 4 files
- ✅ Full TypeScript-free React implementation
- ✅ Responsive layout with header, sidebar, and footer

## Project Structure

```
Galios/
├── temp/
│   ├── device.png       # Единственный исходный логотип устройства
│   └── webifc_api.txt   # Спецификация API
├── public/              # Production output directory
│   ├── index.html       # Minified HTML
│   ├── main.css         # Minified CSS
│   ├── main.js          # Minified + gzipped JS
│   └── device.png       # Device logo
├── scripts/
│   └── build.mjs        # Custom build script with gzip compression
├── src/
│   ├── components/
│   │   ├── layout/      # Layout components (Header, Sidebar, Footer, LoginScreen)
│   │   └── sections/    # Content sections (Dashboard, Ports, Network, etc.)
│   ├── config/
│   │   └── routes.js    # Menu configuration per device type
│   ├── mock/
│   │   └── server.js    # Mock backend API server
│   ├── scripts/         # Utility scripts (not React components)
│   │   ├── constants.js # App constants
│   │   ├── formatters.js # Data formatters
│   │   ├── utils.js     # General utilities
│   │   └── validators.js # Input validators
│   ├── services/
│   │   └── api.js       # API service layer with dev/prod URL switching
│   ├── styles/          # Stylus styles
│   │   ├── main.styl
│   │   ├── mixins.styl
│   │   └── variables.styl
│   ├── App.jsx          # Main application component
│   └── main.jsx         # Entry point
├── .env.development     # Development environment variables
├── .gitignore
├── index.html           # Vite HTML template
├── package.json
└── vite.config.js       # Vite configuration

```

## Development

### Prerequisites

- Node.js 16+ 
- npm

### Installation

```bash
npm install
```

### Development Mode

**Option 1: Run servers separately (recommended for debugging)**

Terminal 1 - Mock Backend:
```bash
npm run mock
```

Terminal 2 - Dev Server:
```bash
npm run dev
```

**Option 2: Run both together (Windows only)**

```bash
npm run dev:all
```

The application will be available at:
- **Frontend:** http://localhost:3000
- **Mock API:** http://localhost:3001

### Development Features

- Hot module replacement (HMR)
- Mock backend with realistic API endpoints
- API requests automatically routed to http://localhost:3001
- Test credentials: 
  - Username: `admin` / Password: `admin`
  - Username: `user` / Password: `user`

## Production Build

```bash
npm run build
```

### Build Output

The build process:
1. Runs Vite build to `dist/` directory
2. Applies Terser minification with console removal
3. Compresses main.js with gzip (level 9)
4. Copies files to `public/` directory

Final output in `public/`:
- **index.html** - Minified HTML (~0.3 KB)
- **main.css** - Minified CSS (~7.5 KB)
- **main.js** - Minified + gzipped JavaScript (~48 KB)
- **device.png** - Device logo (~0.4 KB)

**Total:** ~56 KB

### Production API Requests

In production, all API requests use **relative paths** (empty base URL), assuming the device itself serves the API endpoints.

Example:
- Dev: `http://localhost:3001/api/login`
- Prod: `/api/login` (served by device)

## Configuration

### Device Types & Menu

Edit `src/config/routes.js` to configure menu items per device type:

```javascript
export const menuConfig = {
  DeviceTypeA: ['dashboard', 'ports', 'network', 'system', 'logs'],
  DeviceTypeB: ['dashboard', 'network', 'security', 'users', 'settings'],
  DeviceTypeC: ['dashboard', 'ports', 'network', 'diagnostics', 'backup', 'update']
};
```

### Environment Variables

**Development** (`.env.development`):
```
VITE_API_BASE_URL=http://localhost:3001/api
```

**Production**: Uses empty string (relative paths)

## Mock Backend API

The mock server (`src/mock/server.js`) provides these endpoints:

### Authentication
- `POST /api/login` - User login
- `POST /api/logout` - User logout

### Device & System
- `GET /api/device` - Device information
- `GET /api/stats` - Dashboard statistics
- `GET /api/system` - System information

### Configuration
- `GET /api/ports` - Port list and status
- `GET /api/network` - Network configuration
- `GET /api/users` - User list

### Monitoring
- `GET /api/logs?filter=all|error|warning|info` - System logs

### Operations
- `POST /api/diagnostics/run` - Run system diagnostics
- `POST /api/backup/create` - Create backup
- `GET /api/backup/list` - List backups
- `GET /api/update/check` - Check for updates
- `POST /api/update/install` - Install update

## Styling

Stylus preprocessor with:
- Global variables in `src/styles/variables.styl`
- Mixins in `src/styles/mixins.styl`
- Component styles in `src/styles/main.styl`

Variables are automatically imported in all `.styl` files via Vite config.

### Responsive Tables

All tables in the application are optimized for adaptive width:
- **Auto-resizing columns**: Tables automatically adjust column widths based on available space
- **No text wrapping**: Data in cells always stays on a single line (`white-space: nowrap`)
- **Intelligent sizing**: Columns have minimum widths to ensure readability
- **Mobile optimization**: Font sizes and padding reduce on smaller screens
- **Horizontal scroll**: Appears only when absolutely necessary

For detailed information, see [TABLE_OPTIMIZATION.md](TABLE_OPTIMIZATION.md).

## Utility Scripts

Located in `src/scripts/` (not React components):

- **utils.js** - `debounce`, `formatDate`, `deepClone`, `truncate`
- **validators.js** - IP, port, email, MAC address validation
- **formatters.js** - Format speed, bytes, uptime, MAC addresses
- **constants.js** - Device types, port states, API endpoints, colors

## Browser Support

Modern browsers with ES6+ support:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## License

ISC

## Repository

https://github.com/KolebanRuslan/Galios
