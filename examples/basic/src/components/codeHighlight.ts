import './prismManual';
import Prism from 'prismjs';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-bash';

// What prism-react-renderer does for the React example, without React: Prism
// tokenizes, the tokens are split into lines (its normalizeTokens), and each
// token gets the inline style of the nightOwl theme the React pages use.

export interface CodeToken {
  types: string[];
  content: string;
  empty?: boolean;
}

type PrismToken = string | Prism.Token;

const newlineRe = /\r\n|\r|\n/;

function normalizeEmptyLines(line: CodeToken[]) {
  if (line.length === 0) {
    line.push({ types: ['plain'], content: '\n', empty: true });
  } else if (line.length === 1 && line[0].content === '') {
    line[0].content = '\n';
    line[0].empty = true;
  }
}

function appendTypes(types: string[], add: string | string[]): string[] {
  const typesSize = types.length;
  if (typesSize > 0 && types[typesSize - 1] === add) return types;
  return types.concat(add);
}

/** prism-react-renderer's normalizeTokens: nested Prism tokens → lines of flat tokens. */
function normalizeTokens(tokens: PrismToken[]): CodeToken[][] {
  const typeArrStack: string[][] = [[]];
  const tokenArrStack: PrismToken[][] = [tokens];
  const tokenArrIndexStack = [0];
  const tokenArrSizeStack = [tokens.length];
  let i = 0;
  let stackIndex = 0;
  let currentLine: CodeToken[] = [];
  const acc = [currentLine];
  while (stackIndex > -1) {
    while ((i = tokenArrIndexStack[stackIndex]++) < tokenArrSizeStack[stackIndex]) {
      let content: Prism.TokenStream;
      let types = typeArrStack[stackIndex];
      const token = tokenArrStack[stackIndex][i];
      if (typeof token === 'string') {
        types = stackIndex > 0 ? types : ['plain'];
        content = token;
      } else {
        types = appendTypes(types, token.type);
        if (token.alias) types = appendTypes(types, token.alias);
        content = token.content;
      }
      if (typeof content !== 'string') {
        const nested = Array.isArray(content) ? content : [content];
        stackIndex++;
        typeArrStack.push(types);
        tokenArrStack.push(nested);
        tokenArrIndexStack.push(0);
        tokenArrSizeStack.push(nested.length);
        continue;
      }
      const splitByNewlines = content.split(newlineRe);
      currentLine.push({ types, content: splitByNewlines[0] });
      for (let j = 1; j < splitByNewlines.length; j++) {
        normalizeEmptyLines(currentLine);
        acc.push((currentLine = []));
        currentLine.push({ types, content: splitByNewlines[j] });
      }
    }
    stackIndex--;
    typeArrStack.pop();
    tokenArrStack.pop();
    tokenArrIndexStack.pop();
    tokenArrSizeStack.pop();
  }
  normalizeEmptyLines(currentLine);
  return acc;
}

export function highlightLines(code: string, language: string): CodeToken[][] {
  const grammar = Prism.languages[language];
  if (!grammar) return normalizeTokens([code]);
  return normalizeTokens(Prism.tokenize(code, grammar));
}

// prism-react-renderer's themes.nightOwl.
type Style = Record<string, string>;
export const NIGHT_OWL_PLAIN: Style = { color: '#d6deeb', backgroundColor: '#011627' };
const NIGHT_OWL_STYLES: Array<{ types: string[]; style: Style }> = [
  { types: ['changed'], style: { color: 'rgb(162, 191, 252)', fontStyle: 'italic' } },
  { types: ['deleted'], style: { color: 'rgba(239, 83, 80, 0.56)', fontStyle: 'italic' } },
  { types: ['inserted', 'attr-name'], style: { color: 'rgb(173, 219, 103)', fontStyle: 'italic' } },
  { types: ['comment'], style: { color: 'rgb(99, 119, 119)', fontStyle: 'italic' } },
  { types: ['string', 'url'], style: { color: 'rgb(173, 219, 103)' } },
  { types: ['variable'], style: { color: 'rgb(214, 222, 235)' } },
  { types: ['number'], style: { color: 'rgb(247, 140, 108)' } },
  { types: ['builtin', 'char', 'constant', 'function'], style: { color: 'rgb(130, 170, 255)' } },
  { types: ['punctuation'], style: { color: 'rgb(199, 146, 234)' } },
  { types: ['selector', 'doctype'], style: { color: 'rgb(199, 146, 234)', fontStyle: 'italic' } },
  { types: ['class-name'], style: { color: 'rgb(255, 203, 139)' } },
  { types: ['tag', 'operator', 'keyword'], style: { color: 'rgb(127, 219, 202)' } },
  { types: ['boolean'], style: { color: 'rgb(255, 88, 116)' } },
  { types: ['property'], style: { color: 'rgb(128, 203, 196)' } },
  { types: ['namespace'], style: { color: 'rgb(178, 204, 214)' } },
];
const NIGHT_OWL_DICT: Record<string, Style> = {};
for (const { types, style } of NIGHT_OWL_STYLES) {
  for (const type of types) NIGHT_OWL_DICT[type] = { ...NIGHT_OWL_DICT[type], ...style };
}

/** prism-react-renderer's getTokenProps: the classes and inline style of one token. */
export function tokenProps(token: CodeToken): { class: string; style: Style | undefined } {
  const className = `token ${token.types.join(' ')}`;
  if (token.empty) return { class: className, style: { display: 'inline-block' } };
  const styles = token.types.length === 1 && token.types[0] === 'plain'
    ? undefined
    : Object.assign({}, ...token.types.map(type => NIGHT_OWL_DICT[type] ?? {}));
  return { class: className, style: styles };
}
