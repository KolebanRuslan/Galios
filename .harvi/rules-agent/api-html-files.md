# API HTML Test Files Organization

## Directory Structure
All API test HTML files (files matching pattern `*.api.html`) must be placed in the `instructions/api-docs` directory.

## Rules
1. **New API Test Files**: When creating any new `*.api.html` file, always place it in the `instructions/api-docs` directory
2. **Naming Convention**: API test files should follow the pattern `test-{endpoint-name}-api.html`
3. **Purpose**: These files are used for testing and documenting API endpoints

## Examples
- Clear ports API test: `instructions/api-docs/test-clear-ports-api.html`
- DSL ports API test: `instructions/api-docs/test-dslports-api.html`
- Monitors API test: `instructions/api-docs/test-monitors-api.html`

## Implementation Notes
- When generating or creating API test HTML files, always use paths relative to `instructions/api-docs/`
- Keep all API testing and documentation HTML files centralized in this directory
- When referencing these files, adjust paths accordingly
