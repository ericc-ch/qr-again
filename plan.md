# PRD: Bulk QR Code Generator

## 1. Problem & Motivation

**Context:** Users need to generate multiple QR code labels from CSV data for physical asset tagging, inventory management, or product labeling. Current solutions often require manual creation or expensive software.

**User Pain Points:**

- Manually creating QR codes one by one is time-consuming
- Existing tools don't offer print-ready output with precise physical dimensions
- No easy way to map CSV columns to label fields
- Difficult to achieve consistent, professional label layouts

**Target Audience:** Small business owners, warehouse managers, event organizers, or anyone needing bulk QR code labels for physical items.

## 2. Success Criteria & End State

**Success looks like:**

- User uploads a CSV file and within seconds sees a preview of their labels
- One click to open a print-ready page with pixel-perfect A4 layout
- Labels print correctly with real-world measurements (mm)
- Clean, professional appearance matching the provided design reference (QR left, 3 text lines right, all content centered within label)

**Key User Stories:**

1. As a warehouse manager, I want to upload a CSV of asset IDs and print QR labels that I can stick on equipment
2. As an event organizer, I want to generate name badges with QR codes from a guest list
3. As a small business owner, I want to create product labels with QR codes linking to product pages

## 3. Scope, Constraints & Risks

**In Scope:**

- CSV upload and parsing (comma-delimited only)
- Column mapping UI (QR content, top/mid/bottom labels)
- Header skip toggle
- Live preview with first CSV row
- Print-ready page at `/print` route
- **A4 paper size only** (not configurable)
- **Fixed 33mm × 15mm landscape label boxes** (not configurable)
- 12mm × 12mm QR codes
- Configurable horizontal/vertical gaps between labels
- Configurable QR error correction level (L, M, Q, H)
- **Content inside each label auto-centered** (QR + text vertically & horizontally centered within 33mm×15mm box)
- A4 page content centered (nice-to-have, not critical)
- Swiss 721 BT font (user-provided during implementation)

**Out of Scope:**

- Multiple paper sizes
- Label size customization
- Avery/label sheet templates
- PDF generation (HTML print only)
- Custom colors, logos, or styling
- CSV delimiter options (tabs, semicolons)
- Saving/loading templates
- Data persistence
- Portrait orientation

**Technical Constraints:**

- Must use real-world units (mm) for print accuracy
- Print page must use `@media print` CSS for browser print dialog compatibility
- QR generation must happen client-side for privacy (no server upload of CSV data)

**Risks & Mitigation:**

- **Font loading issues:** Ensure Swiss 721 BT is properly loaded via `@font-face` before print
- **Print scaling issues:** Force exact dimensions with `box-sizing: border-box` and mm units
- **CSV parsing edge cases:** Use a robust parser like `papaparse`

## 4. High Level Implementation Strategy

**Architecture Overview:**

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Main Page     │────▶│   Preview       │────▶│   Print Page    │
│   (index.tsx)   │     │   Component     │     │   (/print)      │
│                 │     │                 │     │                 │
│ • CSV Upload    │     │ • First row data│     │ • A4 container  │
│ • Column picker │     │ • Single label  │     │ • Grid layout   │
│ • Config panel  │     │   render        │     │ • All labels    │
│ • Print button  │     │                 │     │ • Auto-print    │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

**Key Technical Decisions:**

1. **QR Library:** Use `etiket` from `.references/` (zero-dependency, supports mm units, SVG output)
2. **CSV Parsing:** Use `papaparse` for robust CSV handling
3. **State Management:** React state (no persistence needed)
4. **Routing:** TanStack Router file-based routing (`/print` route)
5. **Styling:** Tailwind CSS + custom mm-based CSS for print elements
6. **Font:** Load Swiss 721 BT via `@font-face` in CSS

**Data Flow:**

1. User uploads CSV → parsed to array of objects
2. User maps columns → store mapping in state
3. Preview renders using first row + column mapping
4. Print button navigates to `/print` with state passed via URL search params or state management
5. Print page calculates grid layout from gap settings + fixed 33mm×15mm boxes
6. Print page auto-triggers browser print dialog on mount

**Calculation for Grid Layout:**

- A4: 210mm × 297mm
- Box: 33mm × 15mm (landscape, **fixed**)
- Margins: calculated to center content on A4 (optional nice-to-have)
- Columns = floor((210mm - 2×margin) / (33mm + hGap))
- Rows = floor((297mm - 2×margin) / (15mm + vGap))

**Label Content Centering (Critical):**

- Each 33mm × 15mm label must have its content (QR + 3 text lines) centered both vertically and horizontally
- QR sits on the left side, text lines stacked on the right
- The entire content block (QR + text combined) is centered within the 33mm × 15mm box

## 5. Implementation Roadmap

### Phase 1: Core Infrastructure

- [x] Install dependencies: `papaparse` and its TypeScript types
- [x] Add Swiss 721 BT font file to project and configure `@font-face` in CSS
- [x] Set up `/print` route file (`src/routes/print.tsx`)
- [x] Create types/interfaces for CSV data and configuration state

### Phase 2: CSV Upload & Parsing

- [x] Create file upload component with drag-and-drop support
- [x] Implement CSV parsing with `papaparse` (comma delimiter only)
- [x] Store parsed data in component state (array of objects)
- [x] Handle parsing errors with user-friendly messages

### Phase 3: Column Mapping UI

- [x] Build column selector dropdowns (4 selects: QR, top, mid, bottom)
- [x] Populate dropdowns with CSV column names (from header row or auto-generated)
- [x] Add "Skip header row" toggle checkbox
- [x] Disable print button until all 4 columns are mapped

### Phase 4: Live Preview

- [x] Create `LabelPreview` component that accepts one row of data and column mapping
- [x] Implement QR code generation using `etiket` (`qrcode()` with `unit: 'mm'`)
- [x] Style the preview to match exact design: 33mm×15mm box, 12mm QR on left, 3 text lines right
- [x] **Implement content centering within label box** (flexbox/grid with `justify-center items-center`)
- [x] Use first data row (or second if skipping header) for preview

### Phase 5: Print Page Layout

- [x] Create A4 container element (210mm × 297mm) with proper `@media print` CSS
- [x] Implement grid calculation logic for columns/rows based on gap settings
- [x] Build `Label` component for consistent rendering (reuse preview styles)
- [x] Ensure each label has **content auto-centered** (same as preview)
- [x] Map through all CSV rows and render labels in grid layout
- [x] Add page break logic if rows exceed single A4 capacity (multiple pages)
- [x] Auto-trigger `window.print()` on page mount with 500ms delay

### Phase 6: Configuration Panel

- [x] Add error correction level dropdown (L, M, Q, H) — default M
- [x] Add horizontal gap input (mm) — default 2mm
- [x] Add vertical gap input (mm) — default 2mm
- [x] Add "Open Print Page" button that navigates to `/print` with state

### Phase 7: Polish & Testing

- [ ] Test print output with browser print preview (Chrome, Firefox, Safari)
- [ ] Verify mm-to-pixel conversion is accurate at 96 DPI
- [ ] Test with various CSV sizes (10 rows, 100 rows, 1000 rows)
- [ ] Ensure proper handling of empty/null values in columns
- [ ] Add loading states for QR generation
- [ ] Add error boundary for QR generation failures

## 6. UI/UX Specifications

**Main Page Layout:**

```
┌─────────────────────────────────────────┐
│  HEADER                                 │
├─────────────────────────────────────────┤
│                                         │
│  ┌─────────────┐  ┌─────────────────┐   │
│  │             │  │  Configuration  │   │
│  │   CSV       │  │  ─────────────  │   │
│  │  Upload     │  │  Skip header: ☐ │   │
│  │  (Dropzone) │  │                 │   │
│  │             │  │  Column Mapping │   │
│  └─────────────┘  │  QR: [______▼] │   │
│                   │  Top: [______▼] │   │
│  ┌─────────────┐  │  Mid: [______▼] │   │
│  │   PREVIEW   │  │  Bot: [______▼] │   │
│  │  (First Row)│  │                 │   │
│  │  33mm×15mm  │  │  QR Error: [▼] │   │
│  │  ┌─────────┐│  │  H Gap: [__]mm │   │
│  │  │ ┌───┬──┐││  │  V Gap: [__]mm │   │
│  │  │ │QR │ T│││  │                 │   │
│  │  │ │   │ M│││  │  [Print Labels] │   │
│  │  │ │   │ B│││  │                 │   │
│  │  │ └───┴──┘││  │                 │   │
│  │  └─────────┘│  │                 │   │
│  │   (centered)│  │                 │   │
│  └─────────────┘  └─────────────────┘   │
│                                         │
└─────────────────────────────────────────┘
```

**Print Page Layout:**

```
┌────────────────────────────────────────┐ ◀── A4: 210mm × 297mm
│ ┌────┐  ┌────┐  ┌────┐  ┌────┐  ┌────┐│
│ │ L1 │  │ L2 │  │ L3 │  │ L4 │  │ L5 ││ ◀── 33mm × 15mm labels
│ └────┘  └────┘  └────┘  └────┘  └────┘│    (content centered)
│ ┌────┐  ┌────┐  ┌────┐  ┌────┐  ┌────┐│
│ │ L6 │  │ L7 │  │ L8 │  │ L9 │  │L10 ││
│ └────┘  └────┘  └────┘  └────┘  └────┘│
│ ...                                    │
└────────────────────────────────────────┘
```

**Label Component Detail (33mm × 15mm landscape, content centered):**

```
┌─────────────────────────────────┐
│                                 │
│    ┌────────┐  ┌───────────┐    │
│    │        │  │ {top}     │    │
│    │  12mm   │  │ {mid}     │    │
│    │  × 12mm │  │ {bot}     │    │
│    │  QR     │  │           │    │
│    └────────┘  └───────────┘    │
│                                 │
│      (all centered in 33×15)    │
└─────────────────────────────────┘
```

## 7. File Structure

```
src/
├── routes/
│   ├── index.tsx          # Main page with upload, config, preview
│   ├── print.tsx          # Print-ready layout page
│   └── __root.tsx         # Root layout (existing)
├── components/
│   ├── CsvUpload.tsx      # File dropzone component
│   ├── ColumnMapper.tsx   # Column selection UI
│   ├── LabelPreview.tsx   # Single label preview
│   ├── Label.tsx          # Single label component (print)
│   └── PrintLayout.tsx    # A4 grid layout component
├── lib/
│   ├── utils.ts           # Existing utilities
│   ├── csvParser.ts       # CSV parsing logic
│   ├── qrGenerator.ts     # QR code generation (etiket wrapper)
│   └── labelCalculator.ts # Grid/margin calculations
├── types/
│   └── index.ts           # TypeScript interfaces
└── styles/
    └── print.css          # Print-specific styles (mm units)
public/
└── fonts/
    └── swiss-721-bt.ttf   # User-provided font
```

## 8. Dependencies to Add

```bash
pnpm add papaparse
pnpm add -D @types/papaparse
```

**Note:** Use `etiket` from `.references/etiket` for QR generation (already available as reference, may need to install or link).
