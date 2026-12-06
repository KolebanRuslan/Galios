# SFP API Migration: set-warn-src

## Summary
Migrated SFP parameter editing from non-existent `set-sfp-params` endpoint to the documented `set-warn-src` API.

## API Changes

### Old (Removed): set-sfp-params
- Did not exist in actual API
- Attempted to set individual parameters
- Format: `{ port, temp, pin, temp_mode, pin_mode, ... }`

### New (Implemented): set-warn-src
- **Endpoint**: `/set-warn-src`
- **Method**: POST
- **Privilege**: admin
- **Request Body**:
  ```json
  {
    "port": "port-name-string",
    "temp": "<off | sfp | min max>",
    "pin":  "<off | sfp | min max>",
    "pout": "<off | sfp | min max>",
    "bias": "<off | sfp | min max>",
    "vin":  "<off | sfp | min max>"
  }
  ```

- **Response Body**:
  ```json
  {
    "done": true|false
  }
  ```

### Parameter Format
Each parameter (temp, pin, pout, bias, vin) can be set to:
- `"off"` - monitoring disabled
- `"sfp"` - use SFP module's internal thresholds
- `"min max"` - manual thresholds (e.g., `"-10 25"`)

### Example Request
```json
{
  "port": "sfp7",
  "temp": "-10 25",
  "pin":  "sfp",
  "pout": "sfp",
  "bias": "off",
  "vin":  "off"
}
```

## Implementation Changes

### src/services/api.js
- Removed: `setSfpParams(port, params)`
- Added: `setWarnSrc(port, params)`

### src/components/sections/SFP.jsx
- Updated mode change handler to send complete port configuration
- Updated warn-low/warn-high handlers to send complete port configuration
- Removed actual value editing (actual values come from hardware, not editable)
- Removed unused state: `editingCell`, `editValue`
- Removed unused handlers: `handleCellClick`, `handleCellBlur`, `handleKeyDown`

### src/mock/server.js
- Removed: `set-sfp-params` endpoint (non-standard)
- Implemented: `set-warn-src` endpoint following API spec
- Parses parameter strings: "off", "sfp", or "min max"
- Updates mode and thresholds accordingly

## UI Changes
- **Removed**: Actual value editing (temperature, power, bias, voltage values)
  - These are hardware measurements and cannot be manually set
- **Retained**: Mode dropdown editing (off/sfp/manual)
- **Retained**: Warn-low/warn-high threshold editing (when mode is manual)
- Column width stabilization (Mode column min-width fix)

## Behavioral Notes
1. When changing any parameter (mode, warn-low, or warn-high), the component now sends the complete configuration for all five parameters
2. The API expects all parameters to be provided in a single request
3. Actual measured values are read-only and updated via auto-refresh every 5 seconds
