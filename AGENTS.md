Use pnpm as package manager.

Run `pnpm run check` after completing a task. (read `package.json`)

## Code Style

- Do not write extranous comments.
- Prefer inferred types instead of writing explicit types.

## References Directory

The `.references/` directory contains shallow clones of important external repositories.
Never make any changes in this directory, it is ignored by git and meant as reference only.

Prefer exploring and reading this directory over searching for documentation. Think of it as the source of truth.

Available references:

- router - @tanstack/react-router
- etiket - etiket, Zero-dependency barcode & QR code SVG/PNG generator
