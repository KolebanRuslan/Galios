# Markdown Files Organization

## Directory Structure
All Markdown (`.md`) files must be placed in the `instructions` directory.

## Rules
1. **New Markdown Files**: When creating any new `.md` file, always place it in the `instructions` directory
2. **Documentation Files**: Documentation files should go into `instructions/docs/` subdirectory
3. **Project Files**: Project-related markdown files (guides, summaries, updates) go directly into `instructions/`
4. **README Exception**: The main `README.md` in the project root is the only exception and should remain at the root level

## Examples
- Project guides, updates, summaries: `instructions/GUIDE_NAME.md`
- API documentation: `instructions/docs/API_NAME.md`
- Quick start guides: `instructions/docs/QUICKSTART_NAME.md`

## Implementation Notes
- When generating or creating markdown documentation, always use paths relative to `instructions/`
- When referencing markdown files in code or other files, adjust paths accordingly
- Keep the `instructions` directory organized and clean
