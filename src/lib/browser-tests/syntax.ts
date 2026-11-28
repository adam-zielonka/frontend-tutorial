// The TypeScript transform reports the wrong place for an unclosed bracket (always the
// enclosing arrow function), so the panel looks for the likely mistake itself.
const partners: Record<string, string> = {')': '(', ']': '[', '}': '{'};

export type SyntaxLocation = {
  line: number; column: number;
  /** unclosed: `char` is never closed; extra: `char` closes nothing; string: a quote never ends. */
  kind: 'unclosed' | 'extra' | 'string';
  char: string;
};

type Token = {char: string; line: number; column: number};

/** Brackets outside strings, comments and template text, or the first string that never ends. */
function scan(code: string): {tokens: Token[]; string?: Token} {
  const tokens: Token[] = [];
  const templates: number[] = []; // brace depth at each open ${…}
  let line = 1;
  let column = 0;
  let depth = 0;
  let inTemplate = false;
  for (let index = 0; index < code.length; index++) {
    const char = code[index];
    const next = code[index + 1];
    column++;
    if (char === '\n') {
      line++;
      column = 0;
      continue;
    }
    if (inTemplate) {
      if (char === '\\') { index++; column++; }
      else if (char === '`') { inTemplate = false; tokens.push({char, line, column}); }
      else if (char === '$' && next === '{') { templates.push(depth); inTemplate = false; index++; column++; }
      continue;
    }
    if (char === '/' && next === '/') {
      while (index + 1 < code.length && code[index + 1] !== '\n') index++;
      continue;
    }
    if (char === '/' && next === '*') {
      const close = code.indexOf('*/', index + 2);
      const end = close === -1 ? code.length : close + 2;
      for (; index < end - 1; index++) {
        column++;
        if (code[index + 1] === '\n') { line++; column = 0; }
      }
      continue;
    }
    if (char === '\'' || char === '"') {
      const start = {char, line, column};
      let end = index + 1;
      while (end < code.length && code[end] !== char && code[end] !== '\n') end += code[end] === '\\' ? 2 : 1;
      if (code[end] !== char) return {tokens, string: start};
      column += end - index;
      index = end;
      continue;
    }
    if (char === '`') {
      tokens.push({char, line, column});
      inTemplate = true;
      continue;
    }
    if (char === '}' && templates.length && templates[templates.length - 1] === depth) {
      templates.pop();
      inTemplate = true;
      continue;
    }
    if (char === '{') depth++;
    if (char === '}') depth--;
    if ('([{)]}'.includes(char)) tokens.push({char, line, column});
  }
  if (inTemplate) {
    const open = [...tokens].reverse().find(token => token.char === '`');
    if (open) return {tokens, string: open};
  }
  return {tokens};
}

/**
 * Locate the most likely syntax error in lesson code (1-based line and column).
 * A statement line that ends with `;` should open and close its own ( and [; that catches
 * `add(1;` and `add(1));` on the right line. Otherwise the first bracket that is closed by
 * the wrong partner, closes nothing, or is never closed.
 */
export function locateSyntaxError(code: string): SyntaxLocation | undefined {
  const {tokens, string} = scan(code);
  const lines = code.split('\n');
  for (const [index, text] of lines.entries()) {
    // Lines after an unfinished string were not scanned.
    if (string && index + 1 >= string.line) break;
    const trimmed = text.trim();
    if (!trimmed.endsWith(';') || /^[)\]}]/.test(trimmed)) continue;
    const open: Token[] = [];
    for (const token of tokens.filter(item => item.line === index + 1 && '()[]'.includes(item.char))) {
      if (token.char === '(' || token.char === '[') open.push(token);
      else if (open.length && open[open.length - 1].char === partners[token.char]) open.pop();
      else return {line: token.line, column: token.column, kind: 'extra', char: token.char};
    }
    if (open.length) return {line: open[0].line, column: open[0].column, kind: 'unclosed', char: open[0].char};
  }
  if (string) return {line: string.line, column: string.column, kind: 'string', char: string.char};
  const stack: Token[] = [];
  for (const token of tokens) {
    if (token.char === '`') continue;
    if (!(token.char in partners)) { stack.push(token); continue; }
    const opener = stack.pop();
    if (!opener) return {line: token.line, column: token.column, kind: 'extra', char: token.char};
    if (opener.char !== partners[token.char]) {
      // `});` on a line of its own is more often one closer too many than a missing one above.
      return /^[)\]}]/.test(lines[token.line - 1].trim()) && opener.line !== token.line
        ? {line: token.line, column: token.column, kind: 'extra', char: token.char}
        : {line: opener.line, column: opener.column, kind: 'unclosed', char: opener.char};
    }
  }
  const open = stack[stack.length - 1];
  return open ? {line: open.line, column: open.column, kind: 'unclosed', char: open.char} : undefined;
}
