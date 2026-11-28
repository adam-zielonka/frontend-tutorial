import {defaultDark, defaultLight, type SandpackTheme} from '@codesandbox/sandpack-react';

// One code palette for the editor and the reading pane: every colour is a --ft-* token from src/css/custom.css,
// so the editor follows the Docusaurus theme toggle through CSS. Stable objects preserve the running editor when
// only its appearance changes.
// surface1 must stay a literal colour: Sandpack parses it (isDarkColor) to choose its light or dark defaults.
// Keep it equal to --ft-bg, so reading pane, toolbar and editor share one background.
const colors = {
  surface2: 'var(--ft-hover)', // tab and button hover, console row hover
  surface3: 'var(--ft-code-hl)', // the active line, like a highlighted line in the reading pane
  disabled: 'var(--ft-muted)', // line numbers
  base: 'var(--ft-ink)',
  clickable: 'var(--ft-muted)',
  hover: 'var(--ft-ink)',
  accent: 'var(--ft-accent)',
  error: 'var(--ft-danger)',
  errorSurface: 'var(--ft-danger-wash)',
  warning: 'var(--ft-amber-text)',
  warningSurface: 'var(--ft-warning-wash)',
};
const syntax: SandpackTheme['syntax'] = {
  plain: 'var(--ft-code-plain)',
  punctuation: 'var(--ft-code-plain)',
  property: 'var(--ft-code-plain)', // members, methods after a dot, JSX attributes: ink, as in Prism
  comment: {color: 'var(--ft-code-comment)', fontStyle: 'italic'},
  keyword: 'var(--ft-code-keyword)',
  tag: 'var(--ft-code-keyword)', // an HTML tag is language, as in Prism
  definition: 'var(--ft-code-name)', // functions you call or declare, component tags
  string: 'var(--ft-code-value)',
  static: 'var(--ft-code-value)', // numbers, booleans
};
export const editorLight: SandpackTheme = {
  colors: {surface1: '#ffffff', ...colors}, syntax,
  font: {...defaultLight.font, size: '14px', lineHeight: '22px'},
};
export const editorDark: SandpackTheme = {
  colors: {surface1: '#1a181f', ...colors}, syntax,
  font: {...defaultDark.font, size: '14px', lineHeight: '22px'},
};
