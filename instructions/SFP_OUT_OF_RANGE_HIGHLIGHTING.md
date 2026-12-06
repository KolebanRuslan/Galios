# SFP Out-of-Range Value Highlighting

## Overview
Automatic visual highlighting of SFP parameter "Факт" (Actual) values that fall outside the configured Min-Max range.

## Feature Description
When an actual measurement value is below the minimum threshold or above the maximum threshold, the value is highlighted with a red background and bold red text to draw immediate attention.

## Implementation Details

### 1. Range Check Function (`src/components/sections/SFP.jsx` lines 44-56)
```javascript
const isOutOfRange = (actual, warnLow, warnHigh) => {
  const actualNum = parseFloat(actual);
  const lowNum = parseFloat(warnLow);
  const highNum = parseFloat(warnHigh);
  
  if (isNaN(actualNum) || isNaN(lowNum) || isNaN(highNum)) {
    return false;
  }
  
  return actualNum < lowNum || actualNum > highNum;
};
```

**Logic:**
- Converts all values to numbers
- Returns `false` if any value is not a valid number
- Returns `true` if actual < min OR actual > max
- Returns `false` if actual is within [min, max] range

### 2. Dynamic Class Application (line 487)
```javascript
<td className={`param-actual ${isOutOfRange(data.actual, data['warn-low'], data['warn-high']) ? 'out-of-range' : ''}`}>
  {data.actual}
</td>
```

The `out-of-range` class is conditionally applied based on the range check.

### 3. Visual Styling (`src/components/sections/SFP.jsx` lines 858-864)
```css
.param-actual.out-of-range {
  background-color: #f8d7da;  /* Light red background */
  color: #dc3545;              /* Bootstrap danger red */
  border-left: 3px solid #dc3545;  /* Bold red left border */
  font-weight: 700;            /* Extra bold text */
}
```

## Visual Design

### Normal Value (In Range)
- Black text (#212529)
- No background
- Weight: 600

### Out-of-Range Value
- Red text (#dc3545)
- Light red background (#f8d7da)
- 3px red left border
- Weight: 700 (extra bold)

## Use Cases

### Example 1: Temperature Too High
```
SFP_TEMP (C)   | OK    | 95.2  | -40  | 90   | manual
                        ^^^^^
                     Highlighted red (95.2 > 90)
```

### Example 2: Power Too Low
```
SFP_POW_RX (dBm) | WARN | -35.0 | -30  | 0    | manual
                          ^^^^^^
                      Highlighted red (-35.0 < -30)
```

### Example 3: Value In Range
```
SFP_BIAS (mA)   | OK   | 25.5  | 0    | 100  | manual
                        ^^^^^
                     Normal display (0 ≤ 25.5 ≤ 100)
```

## Integration with Existing Features

### Works With:
- **Multi-row selection**: Out-of-range highlighting persists during selection
- **Inline editing**: Remains visible while editing Min/Max values
- **Auto-refresh**: Updates every 5 seconds as actual values change
- **Modified value highlighting**: Both features can coexist (modified = yellow, out-of-range = red)
- **Fixed table layout**: Cell dimensions remain stable with highlighting applied

### Priority:
Out-of-range highlighting takes precedence over normal styling but coexists with:
- Selected row background (blue)
- Modified value highlighting (yellow) on Min/Max columns

## Testing

### Test Scenarios:
1. ✓ Value below minimum → Red highlight
2. ✓ Value above maximum → Red highlight
3. ✓ Value exactly at minimum → Normal display
4. ✓ Value exactly at maximum → Normal display
5. ✓ Value within range → Normal display
6. ✓ Invalid/non-numeric values → Normal display (no error)
7. ✓ Auto-refresh updates highlighting dynamically
8. ✓ Highlighting preserved during row selection
9. ✓ Highlighting updates when Min/Max edited

## Browser Verification
- Navigate to: http://localhost:3000
- Login as admin
- Go to "Параметры SFP" section
- Observe actual values with dynamic range (-30 to 90)
- Values outside configured thresholds will show red highlighting

## Files Modified
- `src/components/sections/SFP.jsx` - Added `isOutOfRange()` function and styling
- `instructions/SFP_OUT_OF_RANGE_HIGHLIGHTING.md` - This documentation

## Related Documentation
- `instructions/SFP_ROW_EDITING.md` - Multi-row selection and editing
- `instructions/SFP_VALUE_HIGHLIGHTING.md` - Modified value highlighting (yellow)
- `instructions/SFP_FEATURE.md` - Overall SFP feature specification
