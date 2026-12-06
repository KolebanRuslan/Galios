# SFP Row-Based Editing Implementation

## Overview
The SFP parameters table now implements row-based editing where administrators can click any row to select it and enable inline editing for that specific row only.

## User Experience

### For Admin Users
1. **Row Selection**: Click any parameter row in the SFP table to select it
2. **Visual Feedback**: Selected row is highlighted with blue background (`#e3f2fd`) and left border
3. **Inline Editing**: Only the selected row's fields become editable:
   - Temperature (°C) - actual value
   - Power RX (dBm) - actual value
   - Power TX (dBm) - actual value
   - Bias Current (mA) - actual value
   - Voltage (mV) - actual value
   - Warn-Low (Min.) - minimum threshold value
   - Warn-High (Max.) - maximum threshold value
   - Mode (dropdown: off/sfp/manual)
4. **Status Column**: Always read-only (never editable)
5. **Deselection**: Click the same row again to deselect and return to read-only mode
6. **Data Persistence**: Selected row's edited values are preserved during automatic data refresh cycles

### For Regular Users
- All rows are read-only
- No selection or editing capability
- Can view all SFP parameters and status

## Technical Implementation

### State Management
```javascript
const [selectedRow, setSelectedRow] = useState(null); // { portName, paramKey }
const [editingCell, setEditingCell] = useState(null);
const [editValue, setEditValue] = useState('');
const [editingWarnLow, setEditingWarnLow] = useState(null);
const [warnLowValue, setWarnLowValue] = useState('');
const [editingWarnHigh, setEditingWarnHigh] = useState(null);
const [warnHighValue, setWarnHighValue] = useState('');
const [localEdits, setLocalEdits] = useState({}); // Store edits for selected row
```

### Key Handlers

#### `handleRowClick(portName, paramKey)`
- Toggles row selection
- Clears editing state and local edits when switching rows
- Admin-only operation

#### `handleCellClick(portName, paramKey, currentValue)`
- Activates inline editing for a specific cell
- Only works if the row is currently selected
- Prevents propagation to row click handler

#### `handleModeChange(portName, paramKey, newMode)`
- Updates the mode dropdown value
- Only works for the selected row
- Calls API and stores result in local edits

#### `handleCellBlur(portName, paramKey)`
- Saves edited actual value when user clicks away or presses Enter
- Only saves if row is selected
- Updates via API and stores in local edits

#### `handleWarnLowClick(portName, paramKey, currentValue)`
- Activates inline editing for warn-low (minimum threshold) cell
- Only works if the row is currently selected
- Prevents propagation to row click handler

#### `handleWarnLowBlur(portName, paramKey)`
- Saves edited warn-low value when user clicks away or presses Enter
- Only saves if row is selected
- Updates via API with `{param}_warn_low` parameter

#### `handleWarnHighClick(portName, paramKey, currentValue)`
- Activates inline editing for warn-high (maximum threshold) cell
- Only works if the row is currently selected
- Prevents propagation to row click handler

#### `handleWarnHighBlur(portName, paramKey)`
- Saves edited warn-high value when user clicks away or presses Enter
- Only saves if row is selected
- Updates via API with `{param}_warn_high` parameter

### Data Refresh Protection
During the 5-second automatic refresh cycle:
- If no row is selected, data updates normally
- If a row is selected, the refresh preserves that row's local edits
- This prevents user changes from being overwritten mid-edit

```javascript
setSfpData(prevData => {
  const newData = response.sfp || [];
  if (!selectedRow) {
    return newData;
  }
  
  // Preserve local edits for selected row
  return newData.map(port => {
    const rowKey = `${port.port}-${selectedRow.paramKey}`;
    const hasLocalEdit = localEdits[rowKey];
    
    if (port.port === selectedRow.portName && hasLocalEdit) {
      return {
        ...port,
        [selectedRow.paramKey]: localEdits[rowKey]
      };
    }
    return port;
  });
});
```

### CSS Styling
```css
.sfp-table tbody tr.selected-row {
  background: #e3f2fd;
  border-left: 3px solid #2196f3;
}

.sfp-table tbody tr.selected-row:hover {
  background: #bbdefb;
}

.param-warn.editable {
  cursor: pointer;
  transition: background-color 0.2s;
}

.param-warn.editable:hover {
  background-color: #e9ecef;
}
```

## API Integration
- **Endpoint**: `/set-sfp-params`
- **Method**: POST
- **Request Body**:
  - For actual value updates: `{ temp: number, pin: number, pout: number, bias: number, vin: number }`
  - For mode updates: `{ temp_mode: string, pin_mode: string, pout_mode: string, bias_mode: string, vin_mode: string }`
  - For warn-low updates: `{ temp_warn_low: number, pin_warn_low: number, pout_warn_low: number, bias_warn_low: number, vin_warn_low: number }`
  - For warn-high updates: `{ temp_warn_high: number, pin_warn_high: number, pout_warn_high: number, bias_warn_high: number, vin_warn_high: number }`

## User Acceptance Criteria ✓
- [x] Clicking a row selects it (admin only)
- [x] Only selected row shows editable controls
- [x] Unselected rows display as plain text
- [x] Status column is never editable
- [x] Mode column shows dropdown only for selected row
- [x] Warn-Low (Min.) column editable for selected row
- [x] Warn-High (Max.) column editable for selected row
- [x] Selected row's data preserved during refresh
- [x] Visual distinction between selected and unselected rows
- [x] Escape key cancels edit
- [x] Enter key commits and closes edit
- [x] Clicking another row switches selection

## Testing Instructions
1. Login as admin user (admin/admin)
2. Navigate to Statistics → Параметры SFP tab
3. Click any parameter row in the table
4. Verify row is highlighted with blue background
5. Click the actual value cell to edit it
6. Change value and press Enter or click away
7. Click the Min. (warn-low) cell to edit minimum threshold
8. Change value and press Enter or click away
9. Click the Max. (warn-high) cell to edit maximum threshold
10. Change value and press Enter or click away
11. Verify mode dropdown is editable only for selected row
12. Wait 5+ seconds for auto-refresh and verify edits persist
13. Click another row to switch selection
14. Click the same row again to deselect
15. Logout and login as regular user (user/user)
16. Verify all rows are read-only with no editing capability
