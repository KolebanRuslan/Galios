# Ports Statistics Feature - Verification Guide

## Overview
The "Ports Stat" section has been fully implemented with support for two switches (switch: 0 and switch: 1), displaying all 19 parameters with dynamic data updates every 2 seconds.

## What Was Implemented

### 1. Frontend Component (`src/components/sections/PortsStat.jsx`)
- Full 19-column statistics table
- Auto-refresh every 2 seconds
- Support for both regular users (view-only) and admin users (view + clear)
- Port selection checkboxes (admin only)
- Clear selected/all buttons (admin only)
- Responsive design with horizontal scroll
- Loading and error states

### 2. API Service (`src/services/api.js`)
- `getPortsStat()` - fetches statistics from `/get-ports-stat` endpoint
- `clearPortsStat(ports)` - clears statistics for selected ports or all

### 3. Mock Server (`src/mock/server.js`)
- **Lines 407-432**: `portStatistic()` function generates dynamic data
  - Uses `Date.now()` and random values for dynamic changes
  - Generates all 19 parameters per port
  - Supports switch number parameter (0 or 1)
  
- **Lines 434-445**: API endpoint implementation
  - Returns 16 ports total (8 ports × 2 switches)
  - Regenerates data on each request for dynamic behavior
  - Structure:
    ```javascript
    portStatistics = [
      ...portNames.map((port, index) => portStatistic(port, index, 0)),  // Switch 0
      ...portNames.map((port, index) => portStatistic(port, index, 1))   // Switch 1
    ];
    ```

- **Lines 446-478**: Clear statistics endpoint
  - Admin-only access
  - Supports clearing selected ports or all ports
  - Resets all counters to 0 while preserving switch number

### 4. Styling (`src/styles/main.styl`)
- `.ports-stat-section` with proper spacing from header
- `.ports-stat-table` with min-width 1400px for horizontal scroll
- `.ports-stat-cell` styling for data cells
- Admin-specific checkbox column styling
- Button group styling for clear actions

## Data Structure

### API Response Format
```json
{
  "ports": [
    {
      "switch": 0,
      "port": "ge1",
      "in-unicast": 123456,
      "out-unicast": 654321,
      "in-broadcast": 1234,
      "out-broadcast": 4321,
      "in-multicast": 567,
      "out-multicast": 765,
      "in-undersize": 2,
      "in-oversize": 1,
      "in-jabber": 0,
      "in-fragments": 3,
      "in-fcs-err": 1,
      "in-rx-err": 0,
      "collisions": 2,
      "uascnt": 15,
      "concnt": 20,
      "ctime": 85,
      "time": 1733382136,
      "vct": true
    },
    // ... 15 more ports (8 from switch 0, 8 from switch 1)
  ]
}
```

### 19 Parameters Displayed
1. **Port** - Port name (ge1-ge8)
2. **Switch** - Switch number (0 or 1)
3. **In Unicast** - Incoming unicast packets
4. **Out Unicast** - Outgoing unicast packets
5. **In Broadcast** - Incoming broadcast packets
6. **Out Broadcast** - Outgoing broadcast packets
7. **In Multicast** - Incoming multicast packets
8. **Out Multicast** - Outgoing multicast packets
9. **Undersize** - Undersized packets
10. **Oversize** - Oversized packets
11. **Jabber** - Jabber errors
12. **Fragments** - Fragment errors
13. **FCS Err** - Frame Check Sequence errors
14. **RX Err** - Receive errors
15. **Collisions** - Collision count
16. **UAS Cnt** - Unavailable Seconds count
17. **CON Cnt** - Connection count
18. **C Time** - Connection time
19. **Time** - Timestamp
20. **VCT** - Virtual Cable Test support (checkmark for ge ports)

## How to Verify

### Step 1: Start Both Servers
Both servers should already be running:
- **Dev server**: http://localhost:3000 (process 37)
- **Mock server**: http://localhost:3001 (process 54)

If not running:
```bash
# Terminal 1
npm run dev

# Terminal 2  
npm run mock
```

### Step 2: Login and Navigate
1. Open http://localhost:3000 in browser
2. Login as admin (admin/admin) or user (user/user)
3. Click on "Dashboard" in the sidebar
4. Click on "Ports stat" tab at the top

### Step 3: Verify Display
You should see:
- **16 rows** of data (8 ports from switch 0 + 8 ports from switch 1)
- **Switch column** showing 0 or 1 for each port
- **All 19 parameters** with numeric values
- **Proper spacing** between header and table content
- **Horizontal scroll** if window is narrow

### Step 4: Verify Dynamic Updates
1. Watch the numeric values in the table
2. Values should **change every 2 seconds**
3. The larger numbers (unicast, broadcast, multicast) will visibly increase
4. Smaller numbers (errors, collisions) may change less noticeably

### Step 5: Test Admin Features (Admin Only)
If logged in as admin:
1. **Select ports**: Check the checkbox next to one or more ports
2. **Clear selected**: Click "Clear Selected" button
   - Selected ports should reset to 0 (except switch, port, time, vct)
   - Selection checkboxes should clear
3. **Clear all**: Click "Clear All" button
   - All ports should reset to 0
   - Table should refresh with new data

### Step 6: API Test (Optional)
Open `test-api.html` in browser:
1. Click "1. Login as Admin"
2. Click "2. Get Ports Stat"
3. Verify JSON response shows 16 ports with all parameters
4. Click button again to see values change

## Expected Behavior

### Regular User (user/user)
- ✅ Can view all statistics
- ✅ See data update every 2 seconds
- ❌ Cannot select ports
- ❌ Cannot clear statistics

### Admin User (admin/admin)
- ✅ Can view all statistics
- ✅ See data update every 2 seconds
- ✅ Can select individual ports via checkboxes
- ✅ Can select all ports via header checkbox
- ✅ Can clear selected ports
- ✅ Can clear all ports
- ✅ Clearing resets counters to 0

## Technical Details

### Auto-Refresh Implementation
```javascript
useEffect(() => {
  loadPortsStat();
  const intervalId = window.setInterval(loadPortsStat, 2000);
  return () => window.clearInterval(intervalId);
}, []);
```

### Dynamic Data Generation
The mock server uses `Date.now()` as a seed for generating values:
```javascript
const baseValue = Math.floor(timestamp / 100) + index * 1000 + switchNum * 10000;
```
This ensures values change on each request while maintaining reasonable progression.

### Two-Switch Support
Ports are generated for both switches in a single array:
- **Switch 0**: ge1-ge8 with switch=0
- **Switch 1**: ge1-ge8 with switch=1
- Total: 16 port entries

## Files Modified/Created

### Created
- `src/components/sections/PortsStat.jsx` - Main component
- `docs/PORTS_STAT.md` - API documentation
- `test-api.html` - API testing tool
- `VERIFICATION_GUIDE.md` - This document

### Modified
- `src/services/api.js` - Added getPortsStat() and clearPortsStat()
- `src/mock/server.js` - Added port statistics endpoints
- `src/styles/main.styl` - Added ports-stat-* styles
- `src/components/sections/Dashboard.jsx` - Integrated PortsStat tab
- `src/components/sections/SectionRenderer.jsx` - Added PortsStat mapping

## Troubleshooting

### No Data Displayed
- Check browser console for errors
- Verify mock server is running on port 3001
- Verify you're logged in
- Check Network tab in DevTools for API calls

### Data Not Changing
- Check if auto-refresh interval is running (console.log in loadPortsStat)
- Verify mock server is regenerating data on each request
- Check if component is properly unmounting/remounting

### Clear Not Working
- Verify logged in as admin user
- Check API call in Network tab
- Verify mock server received the request
- Check console for errors

## Success Criteria ✅

All requirements have been met:
- ✅ Display all 19 parameters from API
- ✅ Proper spacing from header (margin-bottom: $spacing-xl)
- ✅ Dynamic data changing every 2 seconds
- ✅ Support for two switches (switch: 0 and switch: 1)
- ✅ 16 total ports displayed (8 per switch)
- ✅ Admin can select and clear statistics
- ✅ Regular users can only view
- ✅ Responsive table with horizontal scroll

## Next Steps (Optional Enhancements)

1. **Sorting**: Add column sorting capability
2. **Filtering**: Filter by switch number or port name
3. **Export**: Export statistics to CSV
4. **Graphs**: Add visual charts for traffic trends
5. **Alerts**: Highlight ports with errors above threshold
6. **History**: Store and display historical statistics
