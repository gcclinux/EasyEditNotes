# EasyEditNotes

EasyEditNotes is a lightweight, local-first Markdown notes app built with Vite, React and TypeScript. It focuses on fast writing, rich Markdown features (including Mermaid diagrams), and a compact, productive layout: sidebar, editor, and live preview.

## Key features

- Fast Markdown editing with live preview (powered by `marked`) and sanitized output (using `DOMPurify`).
- Mermaid diagram support with multiple templates and robust rendering across theme changes and pane resizes.
- Templates system for quickly creating notes (Meeting Notes, Project Plan, Daily Journal, Travel Log, Workout Log, Study Notes).
- Resizable editor/preview panes with a draggable splitter and double-click to reset.
- Export options: Export to MD/TXT, and Print (save to PDF via browser print dialog).
- UI touches: primary-styled toolbar, pastel note chips in the sidebar, undo history, and keyboard chords for quick inserts.

## Screenshots

Below are a few screenshots (from the `screenshots/` folder) showing features that are already implemented.

### Templates

![](/screenshots/templates.png)

### Images / Links menu

![](/screenshots/images.png)

### Links examples

![](/screenshots/links.png)

### Mermaid templates and preview

![](/screenshots/mermaid.png)

### Latest screenshot - ongoing development

![](/screenshots/details.png)

## Get started

1. Install dependencies:

```bash
npm install
```

2. Start the dev server:

```bash
npm run dev
```

Then open the URL shown in the terminal (usually `http://localhost:5173/`).

## Common scripts

- `npm run build` — Build for production
- `npm run preview` — Preview the production build locally after building

## Notes

- The app stores notes locally in `localStorage` (key: `easyeditnotes.notes.v1`).
- Theme preference is persisted in `localStorage` (`easyeditnotes.theme`).
- If you add or replace screenshots, ensure they live in the `screenshots/` directory and are named accordingly.

## Contributing

Fork the repo and open a pull request with improvements — feature ideas and fixes are welcome.

## License

This project is released under the MIT License. You can copy the text below into a `LICENSE` file or keep it here for quick reference. Replace <Your Name> and the year as appropriate.

```
MIT License

Copyright (c) 2025 Ricardo Wagemaker

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
