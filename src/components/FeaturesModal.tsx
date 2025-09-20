import logo from '../assets/easyeditnotes.svg';

interface FeaturesModalProps {
  open: boolean;
  onClose: () => void;
}

export function FeaturesModal({ open, onClose }: FeaturesModalProps) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="features-title">
      <div className="modal features-modal">
        <div className="features-hero-accent" aria-hidden="true" />
        <div className="modal-header features-header">
          <div className="features-hero">
            <div className="features-hero-logo">
              <img src={logo} alt="EasyEditNotes" />
            </div>
            <div className="features-hero-text">
              <h2 id="features-title" className="features-title">Features</h2>
              <div className="features-subtitle">Everything you need to write, structure, and share notes—fast.</div>
            </div>
          </div>
          <button className="icon-btn" aria-label="Close features" title="Close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="features-grid">
            <div className="feature-card">
              <h3>Templates</h3>
              <p>Kickstart with ready-made templates: Meeting Notes, Project Plan, Study Notes, Travel Log, Workout Log, and a Daily Journal.</p>
            </div>
            <div className="feature-card">
              <h3>Formatting</h3>
              <p>Bold, Italic, Strikethrough, Inline Code, Code Blocks, Blockquotes, Headers—apply in a click with live preview.</p>
            </div>
            <div className="feature-card">
              <h3>Tables & Media</h3>
              <p>Insert tables, icons, images, links, tasks, and footnotes. Build rich notes that stay readable.</p>
            </div>
            <div className="feature-card">
              <h3>Diagrams</h3>
              <p>Use Mermaid to create flowcharts, sequence diagrams, ER diagrams, and more—right inside your notes.</p>
            </div>
            <div className="feature-card">
              <h3>Export & Print</h3>
              <p>Export any note to Markdown or TXT. Print a clean, styled preview whenever you need a hard copy.</p>
            </div>
            <div className="feature-card">
              <h3>Flexible Layout</h3>
              <p>Resizable split view between editor and preview, with dark/light themes and an optional collapsible sidebar.</p>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn primary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
