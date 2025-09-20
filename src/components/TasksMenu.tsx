import type { RefObject } from 'react';

export interface TasksMenuProps {
  open: boolean;
  onToggle: () => void;
  onRequestClose: () => void;
  containerRef: RefObject<HTMLDivElement | null>;
  onInsertTask: (markdown: string) => void;
}

export function TasksMenu({ open, onToggle, onRequestClose, containerRef, onInsertTask }: TasksMenuProps) {
  const templates = [
    {
      label: '🠊 Basic Task List',
      markdown: '- [ ] This item is unchecked\n- [x] This item is checked',
      description: 'Simple checked/unchecked items',
    },
    {
      label: '🠊 Project Tasks',
      markdown:
        '## Project Tasks\n\n- [ ] Define requirements\n- [ ] Create wireframes\n- [ ] Develop features\n- [ ] Testing\n- [ ] Deployment',
      description: 'Project management template',
    },
    {
      label: '🠊 Daily Checklist',
      markdown:
        '### Daily Tasks\n\n- [ ] Morning routine\n- [ ] Check emails\n- [ ] Important meetings\n- [ ] Review progress\n- [ ] Plan tomorrow',
      description: 'Daily productivity template',
    },
    {
      label: '🠊 Shopping List',
      markdown:
        '### Shopping List\n\n- [ ] Groceries\n  - [ ] Milk\n  - [ ] Bread\n  - [ ] Eggs\n- [ ] Household items\n  - [ ] Soap\n  - [ ] Paper towels',
      description: 'Nested shopping list',
    },
    {
      label: '🠊 Study Checklist',
      markdown:
        '### Study Plan\n\n- [ ] Read chapter 1\n- [ ] Take notes\n- [ ] Practice exercises\n- [ ] Review concepts\n- [ ] Prepare for quiz',
      description: 'Academic study template',
    },
  ];

  function asCodeBlock(md: string): string {
    return ['```markdown', md, '```', ''].join('\n');
  }

  return (
    <div className={"dropdown" + (open ? ' open' : '')} ref={containerRef}>
      <button
        className="btn primary"
        title="Insert task/checklist"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={onToggle}
      >
       &#9745; Tasks ▾
      </button>
      <ul className="dropdown-menu" role="listbox" onClick={onRequestClose}>
        {templates.map((tpl, idx) => (
          <li key={tpl.label} role="option">
            <button className="dropdown-item" onClick={() => onInsertTask(asCodeBlock(tpl.markdown))}>
              <span className="item-label">{tpl.label}</span>
            </button>
            {tpl.description && (
              <div className="dropdown-subtext"><em>{tpl.description}</em></div>
            )}
            {idx < templates.length - 1 && <div className="dropdown-divider" />}
          </li>
        ))}
      </ul>
    </div>
  );
}
