# SFP Parameters Modified Values Highlighting

## Overview
Visual highlighting for edited parameter values in the SFP section to help users identify which Min/Max threshold values they have modified.

## Implementation Date
December 6, 2026

## Feature Description
When an admin user edits the `Мин.` (warn-low) or `Макс.` (warn-high) threshold values for SFP parameters, the modified cells are visually highlighted with a distinctive yellow background and left border to clearly indicate the changes.

## Technical Implementation

### State Management
Added `originalValues` state to track the original threshold values when a row is first selected:

```javascript
const [originalValues, setOriginalValues] = useState({});
// Structure: { "port-paramKey": { warn-low: value, warn-high: value } }
```

### Helper Function
Created `isValueModified()` helper to check if a value has been edited:

```javascript
const isValueModified = (portName, paramKey, field) => {
  const rowKey = `${portName}-${paramKey}`;
  if (!originalValues[rowKey]) return false;
  const edited = localEdits[rowKey]?.[field];
  const original = originalValues[rowKey][field];
  return edited !== undefined && edited !== original;
};
```

### Row Selection Enhancement
Updated `handleRowClick()` to:
1. Capture original values when a row is first selected
2. **Prevent deselection if row has unsaved edits** (warn-low, warn-high, or mode changes)

```javascript
// Prevent deselection if row has unsaved edits
const hasEdits = localEdits[rowKey] && (
  localEdits[rowKey]['warn-low'] !== undefined ||
  localEdits[rowKey]['warn-high'] !== undefined ||
  localEdits[rowKey]['mode'] !== undefined
);

if (hasEdits) {
  // Don't deselect - keep the row selected to prevent accidental data loss
  return;
}
```

This protection ensures users cannot accidentally lose their work by clicking the row again.

### CSS Styling
Added `.modified` class with distinctive yellow highlighting:

```css
.param-warn.modified {
  background-color: #fff3cd;
  border-left: 3px solid #ffc107;
  font-weight: 600;
  color: #856404;
}
```

**Visual Properties:**
- Background: Light yellow (`#fff3cd`)
- Left border: 3px solid yellow/amber (`#ffc107`)
- Font weight: Bold (600)
- Text color: Dark yellow-brown (`#856404`)

### JSX Integration
Modified cells apply the `modified` class conditionally:

```jsx
<td 
  className={`param-warn ${isSelected && isAdmin ? 'editable' : ''} ${isValueModified(port.port, key, 'warn-low') ? 'modified' : ''}`}
  onClick={(e) => isSelected && handleCellClick(port.port, key, 'warn-low', data['warn-low'], e)}
>
```

## User Experience

### Workflow
1. Admin selects a parameter row (original values are stored)
2. Admin clicks and edits Мин. or Макс. value
3. Cell immediately shows yellow highlight after edit
4. **Deselection Protection**: If the row has unsaved edits, clicking the row again will NOT deselect it (prevents accidental data loss)
5. Highlight persists through auto-refresh cycles (every 5 seconds)
6. Row can be deselected and highlight cleared by:
   - "Применить" (Apply) is clicked → values sent to device
   - "Сохранить" (Save) is clicked → values persisted
   - "По умолчанию" (Default) is clicked → values reset
   - Clicking another unedited row → previous row deselects only if no edits exist

### Visual Indicators
- **Normal cell**: Gray text, white background
- **Editable cell (hover)**: Light gray background on hover
- **Editing cell**: Input field with blue border
- **Modified cell**: Yellow background, amber left border, bold text

## Files Modified

### Component
- `src/components/sections/SFP.jsx`
  - Added `originalValues` state (line 32)
  - Added `isValueModified()` helper (lines 35-41)
  - Enhanced `handleRowClick()` to store original values (lines 134-146)
  - Applied `.modified` class in warn-low and warn-high cells (lines 458, 477)
  - Added `.param-warn.modified` CSS rules (lines 810-815)

## Benefits
1. **Clear Visual Feedback**: Users immediately see which values they've changed
2. **Change Tracking**: Easy to identify modified parameters before applying changes
3. **Error Prevention**: Reduces accidental overwrites by making edits obvious
4. **Accidental Deselection Protection**: Prevents losing unsaved work by blocking deselection when edits exist
5. **Better UX**: Aligns with standard form editing patterns and prevents frustrating data loss

## Related Features
- Multi-row selection (SFP_ROW_EDITING.md)
- Auto-refresh protection for edited values
- Three-button control panel (Применить, Сохранить, По умолчанию)
- Status column badge styling (matching DSL Ports Show)

## Testing Checklist
- [ ] Modified cells show yellow highlight after editing
- [ ] Highlight persists through auto-refresh
- [ ] Highlight clears after Apply/Save/Default actions
- [ ] **Row with edits cannot be deselected by clicking it again**
- [ ] Unedited rows can still be deselected normally
- [ ] Multiple cells can be highlighted simultaneously
- [ ] Only admin users see the modification highlighting (linked to editing capability)
- [ ] Original values are captured correctly on first row selection
- [ ] Mode changes also trigger deselection protection
