import type { RefObject } from 'react';

export interface MermaidMenuProps {
  open: boolean;
  onToggle: () => void;
  onRequestClose: () => void;
  containerRef: RefObject<HTMLDivElement | null>;
  onInsertMermaid: (markdown: string) => void;
}

export function MermaidMenu({ open, onToggle, onRequestClose, containerRef, onInsertMermaid }: MermaidMenuProps) {
  const templates = [
    {
      name: 'gitGraph',
      description: 'Git graph example diagram',
      markdown:
        '```mermaid\n' +
        'gitGraph\n' +
        '    commit\n' +
        '    commit\n' +
        '    branch develop\n' +
        '    checkout develop\n' +
        '    commit\n' +
        '    commit\n' +
        '    checkout main\n' +
        '    merge develop\n' +
        '    commit\n' +
        '    commit\n' +
        '```\n',
    },
      {
        name: 'classDiagram',
        description: 'UML-style class diagram example',
        markdown:
          '```mermaid\n' +
          'classDiagram\n' +
          '    Animal <|-- Duck\n' +
          '    Animal <|-- Fish\n' +
          '    Animal <|-- Zebra\n' +
          '    Animal : +int age\n' +
          '    Animal : +String gender\n' +
          '    Animal: +isMammal()\n' +
          '    Animal: +mate()\n' +
          '    class Duck{\n' +
          '      +String beakColor\n' +
          '      +swim()\n' +
          '      +quack()\n' +
          '    }\n' +
          '    class Fish{\n' +
          '      -int sizeInFeet\n' +
          '      -canEat()\n' +
          '    }\n' +
          '    class Zebra{\n' +
          '      +bool is_wild\n' +
          '      +run()\n' +
          '    }\n' +
          '```\n',
      },
        {
          name: 'flowchart',
          description: 'Two flowcharts (RL and LR) with labeled edges and FontAwesome icon example',
          markdown:
            '```mermaid\n' +
            'flowchart RL\n' +
            '    A[Christmas] -->|Get money| B(Go shopping)\n' +
            '    B --> C{Let me think}\n' +
            '    C -->|One| D[Laptop]\n' +
            '    C -->|Two| E[iPhone]\n' +
            '    C -->|Three| F[fa:fa-car Car]\n' +
            '\n' +
            '```\n\n' +
            '```mermaid\n' +
            'flowchart LR\n' +
            '    A[Christmas] -->|Get money| B(Go shopping)\n' +
            '    B --> C{Let me think}\n' +
            '    C -->|One| D[Laptop]\n' +
            '    C -->|Two| E[iPhone]\n' +
            '    C -->|Three| F[fa:fa-car Car]\n' +
            '\n' +
            '```\n',
        },
          {
            name: 'gantt',
            description: 'Basic Gantt chart with sections and durations',
            markdown:
              '```mermaid\n' +
              'gantt\n' +
              '    title A Gantt Diagram\n' +
              '    dateFormat  YYYY-MM-DD\n' +
              '    section Section\n' +
              '    A task           :a1, 2014-01-01, 30d\n' +
              '    Another task     :after a1  , 20d\n' +
              '    section Another\n' +
              '    Task in sec      :2014-01-12  , 12d\n' +
              '    another task      : 24d\n' +
              '```\n',
          },
            {
              name: 'graphLR',
              description: 'Left-to-right graph workflow example',
              markdown:
                '```mermaid\n' +
                'graph LR\n' +
                '    A[Start] --> B[Develop SmallTextMD]\n' +
                '    B --> C{Testing Phase}\n' +
                '    \n' +
                '    C -->|Passed| D[Quality Assurance]\n' +
                '    D --> G\n' +
                '    C -->|Failed| E[Identify and Fix Issues]\n' +
                '    E --> C\n' +
                '    \n' +
                '    C --> F[Approval for Release]\n' +
                '    F --> G[Marketing Strategy]\n' +
                '    \n' +
                '    G --> H[Manufacturing Start]\n' +
                '    H --> I[Production Setup]\n' +
                '    I -->|Ready| J[Product Manufacture]\n' +
                '    I -->|Not Ready| K[Delay in Production]\n' +
                '    K --> H\n' +
                '    \n' +
                '    J --> L[Market Release]\n' +
                '    L -->|Approved| M[Launch Campaign]\n' +
                '    L -->|Not Approved| N[Postponement Decision]\n' +
                '```\n',
            },
              {
                name: 'erDiagram',
                description: 'Entity-Relationship diagram example',
                markdown:
                  '```mermaid\n' +
                  'erDiagram\n' +
                  '    CUSTOMER }|..|{ DELIVERY-ADDRESS : has\n' +
                  '    CUSTOMER ||--o{ ORDER : places\n' +
                  '    CUSTOMER ||--o{ INVOICE : "liable for"\n' +
                  '    DELIVERY-ADDRESS ||--o{ ORDER : receives\n' +
                  '    INVOICE ||--|{ ORDER : covers\n' +
                  '    ORDER ||--|{ ORDER-ITEM : includes\n' +
                  '    PRODUCT-CATEGORY ||--|{ PRODUCT : contains\n' +
                  '    PRODUCT ||--o{ ORDER-ITEM : "ordered in"\n' +
                  '```\n',
              },
                {
                  name: 'timeline',
                  description: 'Quarterly timeline with sections and milestones',
                  markdown:
                    '```mermaid\n' +
                    'timeline   \n' +
                    'section Q4 2024   \n' +
                    '    Dec 24 : WPA Doc Conversion to MD: Embed WPA MD Docs: Initiate Quality Assurance: Initiate Risk gov: Stand up Test Env: Specific measures of success   \n' +
                    'section Q1 2025   \n' +
                    '    Jan 25: Prompt Logic: Testing & Verify (Test Env) : Stand up Prod Env : Identify Beta Test Group   \n' +
                    '    Feb 25: Beta Testing (prod Env) : Ratify Benefits: Tuning & SIgn off   \n' +
                    '    Mar 25: Promote to Prod as POV / controlled use : Tuning Optimisation   \n' +
                    'section Q2 2025:   \n' +
                    '    Apr 25: Monitoring : Continual Cross ref testing   \n' +
                    '```\n',
                },
                    {
                      name: 'journey',
                      description: 'User journey diagram example',
                      markdown:
                        '```mermaid\n' +
                        'journey\n' +
                        '    title My working day\n' +
                        '    section Go to work\n' +
                        '      Make tea: 5: Me\n' +
                        '      Go upstairs: 3: Me\n' +
                        '      Do work: 1: Me, Cat\n' +
                        '    section Go home\n' +
                        '      Go downstairs: 5: Me\n' +
                        '      Sit down: 3: Me\n' +
                        '```\n',
                    },
  ];

  return (
    <div className={"dropdown" + (open ? ' open' : '')} ref={containerRef}>
      <button
        className="btn primary"
        title="Insert Mermaid diagram"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={onToggle}
      >
        ⚶ Mermaid ▾
      </button>
      <ul className="dropdown-menu" role="listbox" onClick={onRequestClose}>
        {templates.map((tpl, idx) => (
          <li key={tpl.name} role="option">
            <button className="dropdown-item" onClick={() => onInsertMermaid(tpl.markdown)}>
              <span className="item-label">{String.fromCodePoint(9910)} {tpl.name}</span>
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
