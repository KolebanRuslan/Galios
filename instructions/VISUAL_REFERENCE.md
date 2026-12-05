# Ports Statistics - Visual Reference

## What You Should See

### Browser View: http://localhost:3000

```
┌─────────────────────────────────────────────────────────────┐
│  Device Control                    admin ▼  🔄  Logout      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Dashboard          ← Active Section                         │
│  Ports                                                       │
│  Network                                                     │
│  Settings                                                    │
│  Users                                                       │
│  System                                                      │
│  Logs                                                        │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Dashboard > [ Traffic ] [ Ports stat ] ← Active Tab        │
│                                                              │
│  Port Statistics                                            │
│                                                              │
│  Select All ☐  [Clear Selected]  [Clear All] ← Admin Only  │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │☐│Sw│Port│In-Uni│Out-Uni│In-Bc│Out-Bc│In-Mc│...│Time│✓│ │
│  ├────────────────────────────────────────────────────────┤ │
│  │☐│0 │ge1 │17.9B │17.9B  │1.7B │1.7B  │898M │...│1796│✓│ │
│  │☐│0 │ge2 │17.9B │17.9B  │1.7B │1.7B  │898M │...│1796│✓│ │
│  │☐│0 │ge3 │17.9B │17.9B  │1.7B │1.7B  │898M │...│1796│✓│ │
│  │☐│0 │ge4 │17.9B │17.9B  │1.7B │1.7B  │898M │...│1796│✓│ │
│  │☐│0 │ge5 │17.9B │17.9B  │1.7B │1.7B  │898M │...│1796│✓│ │
│  │☐│0 │ge6 │17.9B │17.9B  │1.7B │1.7B  │898M │...│1796│✓│ │
│  │☐│0 │ge7 │17.9B │17.9B  │1.7B │1.7B  │898M │...│1796│✓│ │
│  │☐│0 │ge8 │17.9B │17.9B  │1.7B │1.7B  │898M │...│1796│✓│ │
│  │☐│1 │ge1 │27.9B │27.9B  │2.7B │2.7B  │1.3B │...│1796│✓│ │
│  │☐│1 │ge2 │27.9B │27.9B  │2.7B │2.7B  │1.3B │...│1796│✓│ │
│  │☐│1 │ge3 │27.9B │27.9B  │2.7B │2.7B  │1.3B │...│1796│✓│ │
│  │☐│1 │ge4 │27.9B │27.9B  │2.7B │2.7B  │1.3B │...│1796│✓│ │
│  │☐│1 │ge5 │27.9B │27.9B  │2.7B │2.7B  │1.3B │...│1796│✓│ │
│  │☐│1 │ge6 │27.9B │27.9B  │2.7B │2.7B  │1.3B │...│1796│✓│ │
│  │☐│1 │ge7 │27.9B │27.9B  │2.7B │2.7B  │1.3B │...│1796│✓│ │
│  │☐│1 │ge8 │27.9B │27.9B  │2.7B │2.7B  │1.3B │...│1796│✓│ │
│  └────────────────────────────────────────────────────────┘ │
│  ↔ Scroll horizontally to see all 19 columns →             │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Key Visual Features

### 1. Table Header (All 19 Columns)
```
┌──┬────┬──────┬──────────┬───────────┬─────────┬──────────┬─────────┬──────────┬─────────┬──────────┬────────┬───────────┬──────────┬────────────┬────────────┬──────────┬──────────┬────────┬────────┬─────┐
│☐│Sw  │Port  │In Unicast│Out Unicast│In Bcast │Out Bcast │In Mcast │Out Mcast │Undersize│Oversize  │Jabber  │Fragments │FCS Err   │RX Err      │Collisions  │UAS Cnt   │CON Cnt   │C Time  │Time    │VCT  │
└──┴────┴──────┴──────────┴───────────┴─────────┴──────────┴─────────┴──────────┴─────────┴──────────┴────────┴───────────┴──────────┴────────────┴────────────┴──────────┴──────────┴────────┴────────┴─────┘
```

### 2. Dynamic Value Changes (Watch These!)

**At 10:00:00:**
```
ge1 (Sw 0) │ In-Unicast: 17964542957 │ Out-Unicast: 17964543210 │ Time: 1796454289
```

**At 10:00:02 (2 seconds later):**
```
ge1 (Sw 0) │ In-Unicast: 17964543254 │ Out-Unicast: 17964543444 │ Time: 1796454291
                        ↑ Changed!              ↑ Changed!              ↑ Changed!
```

**At 10:00:04 (2 seconds later):**
```
ge1 (Sw 0) │ In-Unicast: 17964543551 │ Out-Unicast: 17964543678 │ Time: 1796454293
                        ↑ Changed!              ↑ Changed!              ↑ Changed!
```

### 3. Switch Column Indicators

```
Port Rows Grouped by Switch:
─────────────────────────────
Switch 0 (8 ports):
  │ 0 │ ge1 │ ...
  │ 0 │ ge2 │ ...
  │ 0 │ ge3 │ ...
  │ 0 │ ge4 │ ...
  │ 0 │ ge5 │ ...
  │ 0 │ ge6 │ ...
  │ 0 │ ge7 │ ...
  │ 0 │ ge8 │ ...

Switch 1 (8 ports):
  │ 1 │ ge1 │ ...
  │ 1 │ ge2 │ ...
  │ 1 │ ge3 │ ...
  │ 1 │ ge4 │ ...
  │ 1 │ ge5 │ ...
  │ 1 │ ge6 │ ...
  │ 1 │ ge7 │ ...
  │ 1 │ ge8 │ ...
```

### 4. Admin Controls (When Logged in as admin/admin)

```
┌─────────────────────────────────────────────┐
│ ☑ Select All                                │
│ [ Clear Selected (3) ]  [ Clear All ]       │
└─────────────────────────────────────────────┘

Table rows with selections:
│ ☑ │ 0 │ ge1 │ ... ← Selected
│ ☐ │ 0 │ ge2 │ ...
│ ☑ │ 0 │ ge3 │ ... ← Selected
│ ☐ │ 0 │ ge4 │ ...
│ ☑ │ 1 │ ge1 │ ... ← Selected
```

### 5. Regular User View (When logged in as user/user)

```
┌─────────────────────────────────────────────┐
│ Port Statistics                             │
│ (No selection checkboxes)                   │
│ (No clear buttons)                          │
└─────────────────────────────────────────────┘

Table rows without checkboxes:
│ 0 │ ge1 │ 17964542957 │ 17964543210 │ ...
│ 0 │ ge2 │ 17963542859 │ 17963543112 │ ...
│ 0 │ ge3 │ 17962542761 │ 17962543014 │ ...
```

## Expected Behavior Timeline

```
Time    Action                           What You See
─────── ──────────────────────────────── ────────────────────────────────
00:00   Page loads                       "Loading..." message
00:01   First API response               16 rows appear with data
00:03   Auto-refresh #1                  Numbers change slightly
00:05   Auto-refresh #2                  Numbers change again
00:07   Auto-refresh #3                  Numbers continue changing
...     Every 2 seconds                  Values keep updating

User    Clicks "Clear All"               All rows reset to 0
        (admin only)
        
+2sec   Auto-refresh                     New data appears (no longer 0)
+4sec   Auto-refresh                     Data continues updating
```

## Browser Console (What you should NOT see)

✅ **Good - No errors:**
```
[Vite] connected.
[Vite] hmr update /@fs/.../PortsStat.jsx
```

❌ **Bad - If you see errors:**
```
Failed to load ports statistics: ...
GET http://localhost:3001/api/get-ports-stat 401
Authentication required
```
→ Solution: Make sure you're logged in

## Network Tab (Chrome DevTools)

### Expected Requests Every 2 Seconds

```
Request URL: http://localhost:3001/api/get-ports-stat
Request Method: GET
Status Code: 200 OK
Request Headers:
  Authorization: Bearer <token>
Response (200ms):
  {
    "ports": [
      {
        "switch": 0,
        "port": "ge1",
        "in-unicast": 17964542957,
        ...
      },
      ... (15 more ports)
    ]
  }
```

### Request Frequency
```
Timeline:
├── 00:00 - GET get-ports-stat (Initial)
├── 00:02 - GET get-ports-stat (Refresh #1)
├── 00:04 - GET get-ports-stat (Refresh #2)
├── 00:06 - GET get-ports-stat (Refresh #3)
└── ... continues every 2 seconds
```

## Color Scheme & Styling

```
Colors:
- Header background: Light gray (#f5f5f5)
- Header text: Dark gray (#333)
- Border: Light gray (#ddd)
- Hover: Light blue tint (#f0f8ff)
- Selected row: Light blue (#e3f2fd)
- VCT checkmark: Green (#4caf50)

Spacing:
- Header margin-bottom: 32px (xl spacing)
- Table cell padding: 12px
- Button spacing: 8px gap
- Table border: 1px solid

Typography:
- Headers: 600 weight, 13px uppercase
- Data: 400 weight, 14px
- Numbers: Monospace-style alignment
```

## Quick Reference Checklist

When you open the page, verify:

- [ ] You see "Dashboard" in the navigation
- [ ] You see "Ports stat" tab at the top
- [ ] Table has 16 rows of data
- [ ] Switch column shows 0 and 1
- [ ] All 19 columns are visible (scroll right)
- [ ] Numbers are large (billions/millions)
- [ ] Every 2 seconds, numbers change
- [ ] VCT column has checkmarks (✓)
- [ ] If admin: Checkboxes appear in first column
- [ ] If admin: Clear buttons appear above table
- [ ] If user: No checkboxes or clear buttons
- [ ] No error messages in console
- [ ] No red error text on screen

If all items checked → **SUCCESS!** ✅

---

## Comparison: Before vs After

### Before Implementation
```
Dashboard Tab:
  ☐ Ports stat (empty/not implemented)
```

### After Implementation
```
Dashboard Tab:
  ☑ Ports stat (fully functional)
    ├── 16 ports (2 switches)
    ├── 19 parameters each
    ├── Auto-refresh (2s)
    ├── Admin controls
    └── Dynamic data
```

## Screenshot Locations to Verify

1. **Top navigation**: Should show "Dashboard" highlighted
2. **Tab bar**: Should show "Ports stat" tab highlighted
3. **Table header**: Should show all 19 column names
4. **Table body**: Should show 16 rows of data
5. **Switch column**: Should show mix of 0s and 1s
6. **Large numbers**: Billions in unicast columns
7. **Small numbers**: Single digits in error columns
8. **Time column**: Unix timestamp (10 digits)
9. **VCT column**: Checkmarks for all ge ports
10. **Admin controls** (if admin): Checkboxes and buttons

---

Ready to verify? Open your browser and check! 🚀
