// A hand-written override, not generated: `swizzle --wrap` is forbidden for this module (it is not a component), so
// this file imports the theme's own loader through the `@theme-original` alias and adds one token after it. It is not
// ejected either: the ejected loader imports prismjs, which cannot be resolved from src/ under pnpm (the project has no
// direct prismjs dependency), so the types come from prism-react-renderer.
import loadLanguages from '@theme-original/prism-include-languages';
import type {PrismLib} from 'prism-react-renderer';

type Grammar = Parameters<PrismLib['languages']['insertBefore']>[2];
/** Prism types a grammar as a union; read it as the token map it is. */
const tokensOf = (grammar: Grammar | undefined) => grammar as Record<string, Grammar[keyof Grammar]> | undefined;

/** Makes Prism split code the way the editor (Lezer) does, so both panes give the same names the same colour. */
function addCourseTokens(Prism: PrismLib): void {
  const languages = Prism.languages;
  // A member declaration (constructor() {, get isEmpty(): boolean {, async getRamps() {) is a member, not a call:
  // the editor parses it as a property, so it gets no "name" colour here either. The lookahead stays on one line and
  // stops at a dot, so a call followed by a block on a later line, or by .then(function () {, stays a call.
  const memberDefinition = {
    pattern: /(^[ \t]*(?:(?:static|async|get|set|public|private|protected|readonly|override)[ \t]+)*)(?!(?:if|for|while|switch|catch|function|return|await|new|typeof|super)\b)[A-Za-z_$][\w$]*(?=[ \t]*\([^()\n]*\)[^{};=\n.]*\{)/m,
    lookbehind: true,
  };
  for (const lang of ['javascript', 'jsx', 'typescript', 'tsx']) {
    if (!languages[lang]) continue;
    languages.insertBefore(lang, 'class-name', {'member-definition': memberDefinition});
    // typescript was extended from javascript before Prism's js-extras added `method`; give it the same token,
    // so a call after a dot (counters.push()) is a member in ```ts blocks too.
    const method = tokensOf(languages.javascript)?.method;
    if (method && !tokensOf(languages[lang])?.method) languages.insertBefore(lang, 'function', {method} as Grammar);
  }
}

export default function prismIncludeLanguages(PrismObject: PrismLib): void {
  loadLanguages(PrismObject);
  addCourseTokens(PrismObject);
}
