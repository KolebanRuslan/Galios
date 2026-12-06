# SFP Control Buttons Repositioning

## Overview
Moved the three SFP control buttons (Применить, Сохранить, По умолчанию) from the center of the port header to the right side, positioned next to the port state badge.

## Implementation Date
December 6, 2026

## Changes Made

### 1. JSX Structure Update (`SFP.jsx` lines 323-362)
**Previous structure:**
```jsx
<div className="sfp-port-header">
  <div className="sfp-port-title">...</div>
  {isAdmin && <div className="sfp-action-buttons">...</div>}
  <div className="sfp-state-wrapper">...</div>
</div>
```

**New structure:**
```jsx
<div className="sfp-port-header">
  <div className="sfp-port-title">...</div>
  <div className="sfp-header-right">
    {isAdmin && <div className="sfp-action-buttons">...</div>}
    <div className="sfp-state-wrapper">...</div>
  </div>
</div>
```

### 2. CSS Layout Updates (`SFP.jsx` lines 587-597)

**Added `.sfp-header-right` wrapper:**
```css
.sfp-header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-left: auto;
}
```

**Updated `.sfp-action-buttons`:**
- Removed `flex: 1` (no longer needs to expand)
- Removed `justify-content: center` (buttons now align naturally)
- Kept `display: flex` and `gap: 8px` for button spacing

**Removed `.sfp-state-wrapper` margin:**
- Deleted `margin-left: auto` as the parent `.sfp-header-right` now handles right-side positioning

## Visual Result

**Layout:**
```
[Port Name (Port Type)]                     [Применить] [Сохранить] [По умолчанию] [STATE]
│                                           │                                        │
└─ .sfp-port-title                          └─ .sfp-header-right ──────────────────┘
   (left-aligned)                              (right-aligned with 12px gap between buttons and badge)
```

## Key Design Decisions

1. **Wrapper Container**: Created `.sfp-header-right` to group buttons and state badge together on the right
2. **Flexbox Alignment**: Used `margin-left: auto` on the wrapper to push all right-side content to the end
3. **Consistent Spacing**: Maintained 8px gap between buttons, 12px gap between button group and state badge
4. **Admin-Only Rendering**: Buttons remain conditionally rendered only for admin users with DDM data

## Files Modified
- `src/components/sections/SFP.jsx` (lines 323-362, 587-597)

## Testing Checklist
- [x] HMR updated successfully (10:54:23)
- [x] Buttons positioned to the right next to state badge
- [x] Port title remains on the left
- [x] Button visibility controlled by admin status
- [x] Proper spacing maintained between all elements
- [x] Responsive layout preserved

## Related Documentation
- [SFP_ROW_EDITING.md](./SFP_ROW_EDITING.md) - Multi-row editing functionality
- [SFP_OUT_OF_RANGE_HIGHLIGHTING.md](./SFP_OUT_OF_RANGE_HIGHLIGHTING.md) - Value range validation
- [SFP_FEATURE.md](./SFP_FEATURE.md) - Overall SFP feature documentation
