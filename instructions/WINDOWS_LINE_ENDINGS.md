# Windows Line Endings (CRLF) Configuration

## Overview
The build script has been configured to automatically convert all text files to Windows format (CRLF line endings) when running `npm run build`.

## Implementation

### Modified Files
- `scripts/build.mjs` - Added automatic CRLF conversion for text files

### How It Works

1. **Build Process**: When you run `npm run build`, the script:
   - Builds the project with Vite
   - Processes output files
   - **Automatically converts text files to CRLF format** (index.html, main.css)
   - Copies all files to the `public/` directory

2. **Conversion Function**: Added `convertToCRLF()` function that:
   - Removes all existing carriage returns (CR)
   - Converts all line feeds (LF) to carriage return + line feed (CRLF)
   - Preserves binary files (like main.js gzipped, device.png) without changes

### Files Converted
- ✅ `public/index.html` - HTML file with CRLF
- ✅ `public/main.css` - CSS file with CRLF
- ⚠️ `public/main.js` - Gzipped binary file (not converted)
- ℹ️ `public/device.png` - Binary image file (not converted)

## Usage

Simply run the build command as usual:

```bash
npm run build
```

All text files in the `public/` folder will automatically have Windows (CRLF) line endings.

## Verification

You can verify the line endings format using PowerShell:

```powershell
# Check a specific file
$content = [System.IO.File]::ReadAllText("public\index.html")
if ($content -match "`r`n") { "CRLF (Windows)" } else { "LF (Unix)" }
```

## Technical Details

- **Line Ending Formats**:
  - **Windows (CRLF)**: `\r\n` (Carriage Return + Line Feed)
  - **Unix/Linux (LF)**: `\n` (Line Feed only)
  - **Old Mac (CR)**: `\r` (Carriage Return only)

- **Why CRLF?**:
  - Compatibility with Windows text editors (Notepad, etc.)
  - Better compatibility with Windows-based servers
  - Consistent format across the project

## Configuration

If you need to disable CRLF conversion, modify `scripts/build.mjs`:

```javascript
// Comment out or remove these lines:
writeFileSync('public/index.html', convertToCRLF(html), 'utf8');
writeFileSync('public/main.css', convertToCRLF(css), 'utf8');

// Replace with:
writeFileSync('public/index.html', html, 'utf8');
writeFileSync('public/main.css', css, 'utf8');
```

## Date
Created: 2026-12-06
