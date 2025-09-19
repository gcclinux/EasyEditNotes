export type NoteID = string;

export interface Note {
  id: NoteID;
  title: string;
  content: string; // markdown
  createdAt: number; // epoch ms
  updatedAt: number; // epoch ms
}

export type FormatType =
  | 'bold'
  | 'italic'
  | 'strikethrough'
  | 'inlineCode'
  | 'codeBlock'
  | 'bulletList'
  | 'blockquote';

export interface FormatOption {
  type: FormatType;
  label: string;
  markdown: string;
  description?: string;
  shortcut?: string;
}
