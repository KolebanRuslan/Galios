# Switches Priority Mapping Feature

## Overview
Added priority mapping fields section to the Switches component that allows users to configure IP and Tag priority mappings for each switch.

## Implementation Details

### Component: `src/components/sections/Switches.jsx`

#### New State Variables
- `selectedSwitch` - Tracks which switch row is currently selected
- `priorityData` - Holds the priority mapping field values (ip_pri0-3, tag_pri0-3)

#### New Handlers
- `handleRowClick(switchItem)` - Selects a switch row and loads its priority data
- `handlePriorityChange(field, value)` - Updates individual priority field values

#### UI Components Added
1. **Row Selection**: Table rows are now clickable and show highlighted state when selected
2. **Priority Mapping Section**: Appears below the table when a row is selected
   - Two groups: IP Priority Mapping (DSCP → Queue) and Tag Priority Mapping (802.1p → Queue)
   - 8 text input fields total (4 for each mapping type)
   - Fields are disabled for non-admin users
   - Save button at bottom (admin only)

### CSS: `src/styles/switches.css`

#### New Styles Added
- `.row-selected` - Highlights selected table row with blue background and left border
- `.priority-mapping-section` - Container for priority fields section
- `.priority-fields-container` - Grid layout for two priority groups
- `.priority-group` - Individual priority mapping group (IP or Tag)
- `.priority-field` - Individual field with label and input
- `.priority-input` - Text input styling for priority values
- `.priority-actions` - Container for save button

### API Integration

#### Endpoints Used
- `GET /get-switches` - Loads switch data including priority fields
- `POST /set-switch` - Saves switch configuration with priority data

#### Priority Fields Structure
Each switch has 8 priority mapping fields:
- `ip_pri0`, `ip_pri1`, `ip_pri2`, `ip_pri3` - DSCP values mapped to queue 0-3
- `tag_pri0`, `tag_pri1`, `tag_pri2`, `tag_pri3` - 802.1p values mapped to queue 0-3

### User Flow

1. User clicks on any switch row in the table
2. Row becomes highlighted with blue background
3. Priority mapping section appears below table with current values loaded
4. User can edit priority values (if admin)
5. User clicks "Сохранить приоритеты" button to save changes
6. API call sends updated data, page reloads, and selection is maintained

### Validation & Error Handling
- Priority fields accept comma-separated numeric values (e.g., "0,1,2,3")
- Non-admin users see disabled (read-only) fields
- Save errors display alert message
- Loading states shown during API calls

## Testing

### Mock Data
Mock server (`src/mock/server.js`) includes test data:
- Switch 0 and Switch 1 both have full priority mapping data
- Example: `ip_pri0: '0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15'`

### Test File
`instructions/api-docs/test-switches-api.html` includes:
- Form to edit all priority fields
- Visual table showing all priority configurations
- API endpoint testing

## Responsive Design
- Priority fields container uses CSS Grid (2 columns on desktop, 1 on mobile)
- Fields stack vertically on smaller screens
- Touch-friendly sizing for mobile devices

## Accessibility
- All inputs have proper `htmlFor` labels
- Disabled state for non-admin users
- Clear visual feedback for selected rows
- Keyboard navigation supported

## Future Enhancements
- Input validation for priority value format
- Inline error messages for invalid formats
- Duplicate value detection
- Reset individual priority mapping to defaults
