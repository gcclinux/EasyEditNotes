import type { RefObject } from 'react';
import { useState } from 'react';

export interface IconMenuProps {
  open: boolean;
  onToggle: () => void;
  onRequestClose: () => void;
  containerRef: RefObject<HTMLDivElement | null>;
  onInsertIcon: (icon: string) => void;
}

const iconCategories = [
  {
    name: "Status",
    icons: [
      { icon: "✅", label: "Check Mark", description: "Completed/Done" },
      { icon: "❌", label: "Cross Mark", description: "Failed/Error" },
      { icon: "⚠️", label: "Warning", description: "Caution/Alert" },
      { icon: "⭐", label: "Star", description: "Important/Favorite" },
      { icon: "🔥", label: "Fire", description: "Hot/Trending" },
      { icon: "💡", label: "Bulb", description: "Idea/Insight" }
    ]
  },
  {
    name: "Actions",
    icons: [
      { icon: "📝", label: "Memo", description: "Note/Writing" },
      { icon: "🚀", label: "Rocket", description: "Launch/Start" },
      { icon: "🎯", label: "Target", description: "Goal/Objective" },
      { icon: "📊", label: "Chart", description: "Data/Analytics" },
      { icon: "🔧", label: "Wrench", description: "Fix/Settings" },
      { icon: "📅", label: "Calendar", description: "Schedule/Date" }
    ]
  },
  {
    name: "Colors",
    icons: [
      { icon: "🔵", label: "Blue Circle", description: "Info/Primary" },
      { icon: "🟢", label: "Green Circle", description: "Success/Go" },
      { icon: "🔴", label: "Red Circle", description: "Error/Stop" },
      { icon: "🟡", label: "Yellow Circle", description: "Warning/Pause" },
      { icon: "🟣", label: "Purple Circle", description: "Feature/Special" },
      { icon: "🟠", label: "Orange Circle", description: "Review/Process" }
    ]
  },
  {
    name: "Symbols",
    icons: [
      { icon: "✨", label: "Sparkles", description: "New/Magic" },
      { icon: "🎉", label: "Party", description: "Celebration/Success" },
      { icon: "👍", label: "Thumbs Up", description: "Approve/Like" },
      { icon: "👎", label: "Thumbs Down", description: "Disapprove/Dislike" },
      { icon: "💰", label: "Money", description: "Cost/Finance" },
      { icon: "⏰", label: "Clock", description: "Time/Deadline" }
    ]
  }
];

export function IconMenu({ open, onToggle, onRequestClose, containerRef, onInsertIcon }: IconMenuProps) {
  const [openCategory, setOpenCategory] = useState<string | null>(null);

  return (
    <div className={"dropdown" + (open ? ' open' : '')} ref={containerRef}>
      <button
        className="btn primary"
        title="Insert icon"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          if (!open) setOpenCategory(null);
          onToggle();
        }}
      >
        &#9863; Icons ▾
      </button>
      <ul className="dropdown-menu" role="listbox">
        {iconCategories.map((cat, cidx) => (
             <li key={cat.name} className="dropdown-category">
            <button
              className="dropdown-item"
              style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              onClick={(e) => {
                e.stopPropagation();
                setOpenCategory((prev) => (prev === cat.name ? null : cat.name));
              }}
              aria-haspopup="menu"
              aria-expanded={openCategory === cat.name}
            >
                 <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                   {cat.icons?.[0]?.icon && (
                     <span aria-hidden="true" style={{ fontSize: 16 }}>{cat.icons[0].icon}</span>
                   )}
                   <strong>{cat.name}</strong>
                 </span>
              <span style={{ fontSize: 12, marginLeft: 8 }}>{openCategory === cat.name ? '▾' : '▸'}</span>
            </button>
            {openCategory === cat.name && (
              <ul className="dropdown-category-list">
                {cat.icons.map((ic) => (
                  <li key={ic.label} role="option">
                    <button
                      className="dropdown-item"
                      onClick={(e) => {
                        e.stopPropagation();
                        onInsertIcon(ic.icon);
                        setOpenCategory(null);
                        onRequestClose();
                      }}
                    >
                      <span className="item-label" style={{ fontSize: 18, marginRight: 8 }}>{ic.icon}</span>
                      <span className="item-label">{ic.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {cidx < iconCategories.length - 1 && <div className="dropdown-divider" />}
          </li>
        ))}
      </ul>
    </div>
  );
}
