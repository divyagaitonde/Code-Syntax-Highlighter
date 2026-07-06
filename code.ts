figma.showUI(__html__, { width: 320, height: 280 });

type TokenType = 'keyword' | 'string' | 'comment' | 'number' | 'function' | 'type' | 'operator' | 'decorator' | 'property';

interface Token {
  start: number;
  end: number;
  type: TokenType;
}

interface PatternDef {
  type: TokenType;
  regex: RegExp;
}

interface ColorMap {
  keyword: RGB;
  string: RGB;
  comment: RGB;
  number: RGB;
  function: RGB;
  type: RGB;
  operator: RGB;
  decorator: RGB;
  property: RGB;
  default: RGB;
}

const LIGHT_COLORS: ColorMap = {
  keyword:   { r: 0.67, g: 0.05, b: 0.57 },  // #AB0D91 - purple
  string:    { r: 0.77, g: 0.10, b: 0.09 },  // #C41A17 - red
  comment:   { r: 0.38, g: 0.45, b: 0.38 },  // #617361 - muted green-gray
  number:    { r: 0.11, g: 0.28, b: 0.73 },  // #1C47BA - blue
  function:  { r: 0.0,  g: 0.35, b: 0.60 },  // #005999 - teal blue
  type:      { r: 0.0,  g: 0.47, b: 0.46 },  // #007876 - teal
  operator:  { r: 0.0,  g: 0.0,  b: 0.0  },  // black
  decorator: { r: 0.55, g: 0.35, b: 0.0  },  // #8C5900 - amber
  property:  { r: 0.28, g: 0.28, b: 0.28 },  // #474747 - dark gray
  default:   { r: 0.0,  g: 0.0,  b: 0.0  },  // black
};

const DARK_COLORS: ColorMap = {
  keyword:   { r: 0.78, g: 0.47, b: 0.96 },  // #C878F5 - light purple
  string:    { r: 0.87, g: 0.55, b: 0.40 },  // #DE8C66 - orange
  comment:   { r: 0.48, g: 0.56, b: 0.44 },  // #7A8F70 - muted green
  number:    { r: 0.71, g: 0.84, b: 0.59 },  // #B5D696 - light green
  function:  { r: 0.40, g: 0.78, b: 0.94 },  // #66C7F0 - cyan
  type:      { r: 0.31, g: 0.82, b: 0.77 },  // #4FD1C5 - teal
  operator:  { r: 0.85, g: 0.85, b: 0.85 },  // light gray
  decorator: { r: 1.0,  g: 0.78, b: 0.35 },  // #FFC759 - gold
  property:  { r: 0.62, g: 0.78, b: 0.94 },  // #9EC7F0 - light blue
  default:   { r: 0.85, g: 0.85, b: 0.85 },  // light gray
};

const JS_PATTERNS: PatternDef[] = [
  { type: 'comment',   regex: /(\/\/.*$|\/\*[\s\S]*?\*\/)/gm },
  { type: 'string',    regex: /(`(?:[^`\\]|\\.)*`|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g },
  { type: 'decorator', regex: /@\w+/g },
  { type: 'number',    regex: /\b(0x[\da-f]+|0o[0-7]+|0b[01]+|\d+\.?\d*(?:e[+-]?\d+)?)\b/gi },
  { type: 'keyword',   regex: /\b(abstract|async|await|break|case|catch|class|const|continue|debugger|default|delete|do|else|enum|export|extends|finally|for|from|function|get|if|implements|import|in|instanceof|interface|let|new|of|package|private|protected|public|return|set|static|super|switch|this|throw|try|type|typeof|var|void|while|with|yield|true|false|null|undefined)\b/g },
  { type: 'type',      regex: /\b(Array|Boolean|Date|Error|Function|Map|Number|Object|Promise|RegExp|Set|String|Symbol|WeakMap|WeakSet)\b/g },
  { type: 'function',  regex: /\b([a-zA-Z_$]\w*)\s*(?=\()/g },
];

const PYTHON_PATTERNS: PatternDef[] = [
  { type: 'comment',   regex: /(#.*$)/gm },
  { type: 'string',    regex: /("""[\s\S]*?"""|'''[\s\S]*?'''|f"(?:[^"\\]|\\.)*"|f'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g },
  { type: 'decorator', regex: /@\w+(\.\w+)*/g },
  { type: 'number',    regex: /\b(0x[\da-f]+|0o[0-7]+|0b[01]+|\d+\.?\d*(?:e[+-]?\d+)?j?)\b/gi },
  { type: 'keyword',   regex: /\b(and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield|True|False|None)\b/g },
  { type: 'type',      regex: /\b(int|float|str|bool|list|dict|tuple|set|frozenset|bytes|bytearray|type|object|None)\b/g },
  { type: 'function',  regex: /\b([a-zA-Z_]\w*)\s*(?=\()/g },
];

const SQL_PATTERNS: PatternDef[] = [
  { type: 'comment',   regex: /(--.*$|\/\*[\s\S]*?\*\/)/gm },
  { type: 'string',    regex: /('(?:[^'\\]|\\.)*')/g },
  { type: 'number',    regex: /\b(\d+\.?\d*)\b/g },
  { type: 'keyword',   regex: /\b(ADD|ALL|ALTER|AND|AS|ASC|BETWEEN|BY|CASE|CHECK|COLUMN|CONSTRAINT|CREATE|CROSS|DATABASE|DEFAULT|DELETE|DESC|DISTINCT|DROP|ELSE|END|EXCEPT|EXISTS|FOREIGN|FROM|FULL|GROUP|HAVING|IF|IN|INDEX|INNER|INSERT|INTERSECT|INTO|IS|JOIN|KEY|LEFT|LIKE|LIMIT|NOT|NULL|OFFSET|ON|OR|ORDER|OUTER|PRIMARY|REFERENCES|RIGHT|SELECT|SET|TABLE|THEN|UNION|UNIQUE|UPDATE|VALUES|WHEN|WHERE|WITH)\b/gi },
  { type: 'function',  regex: /\b(AVG|COUNT|COALESCE|CONCAT|IFNULL|LENGTH|MAX|MIN|NOW|NULLIF|ROUND|SUM|TRIM|UPPER|LOWER|SUBSTRING|CAST|CONVERT|DATE|EXTRACT|REPLACE)\b/gi },
  { type: 'type',      regex: /\b(BIGINT|BINARY|BIT|BLOB|BOOLEAN|CHAR|DATE|DATETIME|DECIMAL|DOUBLE|ENUM|FLOAT|INT|INTEGER|JSON|LONGTEXT|MEDIUMINT|NUMERIC|REAL|SERIAL|SMALLINT|TEXT|TIME|TIMESTAMP|TINYINT|UUID|VARBINARY|VARCHAR)\b/gi },
];

const JAVA_PATTERNS: PatternDef[] = [
  { type: 'comment',   regex: /(\/\/.*$|\/\*[\s\S]*?\*\/)/gm },
  { type: 'string',    regex: /("(?:[^"\\]|\\.)*")/g },
  { type: 'decorator', regex: /@\w+/g },
  { type: 'number',    regex: /\b(0x[\da-f]+|0b[01]+|\d+\.?\d*[dDfFlL]?)\b/gi },
  { type: 'keyword',   regex: /\b(abstract|assert|boolean|break|byte|case|catch|char|class|continue|default|do|double|else|enum|extends|final|finally|float|for|if|implements|import|instanceof|int|interface|long|native|new|package|private|protected|public|return|short|static|strictfp|super|switch|synchronized|this|throw|throws|transient|try|void|volatile|while|true|false|null)\b/g },
  { type: 'type',      regex: /\b([A-Z]\w*)\b/g },
  { type: 'function',  regex: /\b([a-z]\w*)\s*(?=\()/g },
];

const CSS_PATTERNS: PatternDef[] = [
  { type: 'comment',   regex: /(\/\*[\s\S]*?\*\/)/g },
  { type: 'string',    regex: /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g },
  { type: 'number',    regex: /(\d+\.?\d*(?:px|em|rem|%|vh|vw|pt|deg|s|ms)?)\b/g },
  { type: 'keyword',   regex: /(@(?:media|keyframes|import|font-face|supports|layer|container))\b/g },
  { type: 'property',  regex: /([a-z-]+)\s*(?=:)/g },
  { type: 'function',  regex: /\b(rgb|rgba|hsl|hsla|calc|var|min|max|clamp|url|linear-gradient|radial-gradient)\s*(?=\()/g },
];

const LANGUAGE_PATTERNS: Record<string, PatternDef[]> = {
  javascript: JS_PATTERNS,
  python: PYTHON_PATTERNS,
  sql: SQL_PATTERNS,
  java: JAVA_PATTERNS,
  css: CSS_PATTERNS,
};

function detectLanguage(text: string): string {
  const scores: Record<string, number> = {
    javascript: 0,
    python: 0,
    sql: 0,
    java: 0,
    css: 0,
  };

  // JS/TS indicators
  if (/\b(const|let|var|=>|function\s+\w+\s*\(|===|!==)\b/.test(text)) scores.javascript += 3;
  if (/\b(console\.log|require\(|import .+ from)\b/.test(text)) scores.javascript += 2;
  if (/\b(interface|type\s+\w+\s*=)\b/.test(text)) scores.javascript += 2;

  // Python indicators
  if (/\b(def\s+\w+|class\s+\w+.*:|\bself\b|print\s*\()\b/.test(text)) scores.python += 3;
  if (/\b(elif|True|False|None|import\s+\w+)\b/.test(text)) scores.python += 2;
  if (/^\s*#(?!!).*$/m.test(text) && !/^#include/.test(text)) scores.python += 1;

  // SQL indicators
  if (/\b(SELECT|FROM|WHERE|INSERT\s+INTO|CREATE\s+TABLE)\b/i.test(text)) scores.sql += 3;
  if (/\b(JOIN|GROUP\s+BY|ORDER\s+BY|HAVING)\b/i.test(text)) scores.sql += 2;

  // Java indicators
  if (/\b(public\s+class|private\s+|protected\s+|System\.out)\b/.test(text)) scores.java += 3;
  if (/\b(void|throws|implements|extends\s+\w+)\b/.test(text)) scores.java += 2;
  if (/@Override|@Autowired|@Component/.test(text)) scores.java += 2;

  // CSS indicators
  if (/[{]\s*[\w-]+\s*:.*[;}]/m.test(text)) scores.css += 2;
  if (/@media|@keyframes|:root|\.[\w-]+\s*\{|#[\w-]+\s*\{/.test(text)) scores.css += 3;

  let best = 'javascript';
  let bestScore = 0;
  for (const [lang, score] of Object.entries(scores)) {
    if (score > bestScore) {
      bestScore = score;
      best = lang;
    }
  }
  return best;
}

function tokenize(text: string, patterns: PatternDef[]): Token[] {
  const tokens: Token[] = [];
  const claimed = new Uint8Array(text.length);

  for (const pattern of patterns) {
    pattern.regex.lastIndex = 0;
    let match;
    while ((match = pattern.regex.exec(text)) !== null) {
      const start = match.index;
      const end = match.index + match[0].length;

      // Skip if any character in this range is already claimed
      let overlap = false;
      for (let i = start; i < end; i++) {
        if (claimed[i]) {
          overlap = true;
          break;
        }
      }
      if (overlap) continue;

      // Claim the range
      for (let i = start; i < end; i++) {
        claimed[i] = 1;
      }

      // For function pattern, only color the captured group (function name)
      if (pattern.type === 'function' && match[1]) {
        tokens.push({
          start: match.index,
          end: match.index + match[1].length,
          type: pattern.type,
        });
      } else {
        tokens.push({ start, end, type: pattern.type });
      }
    }
  }

  tokens.sort((a, b) => a.start - b.start);
  return tokens;
}

figma.ui.onmessage = async (msg: { type: string; darkMode: boolean; language: string }) => {
  if (msg.type === 'highlight-code') {
    const selection = figma.currentPage.selection;
    if (selection.length === 0) {
      figma.notify('Please select a text node');
      return;
    }

    const colors = msg.darkMode ? DARK_COLORS : LIGHT_COLORS;
    let count = 0;

    for (const node of selection) {
      if (node.type === 'TEXT') {
        await highlightText(node, colors, msg.darkMode, msg.language);
        count++;
      }
    }

    if (count === 0) {
      figma.notify('No text nodes found in selection');
    } else {
      figma.notify(`Highlighted ${count} text node${count > 1 ? 's' : ''} (${msg.darkMode ? 'dark' : 'light'} mode)`);
    }
  }

  if (msg.type === 'cancel') {
    figma.closePlugin();
  }
};

async function highlightText(textNode: TextNode, colors: ColorMap, darkMode: boolean, language: string) {
  const text = textNode.characters;
  if (text.length === 0) return;

  // Load all fonts used in the text node
  const fontsToLoad = new Set<string>();
  for (let i = 0; i < text.length; i++) {
    const font = textNode.getRangeFontName(i, i + 1) as FontName;
    fontsToLoad.add(`${font.family}::${font.style}`);
  }
  for (const key of fontsToLoad) {
    const [family, style] = key.split('::');
    await figma.loadFontAsync({ family, style });
  }

  // Set base color for all text
  textNode.setRangeFills(0, text.length, [{ type: 'SOLID', color: colors.default }]);

  // Determine language and patterns
  const lang = language === 'auto' ? detectLanguage(text) : language;
  const patterns = LANGUAGE_PATTERNS[lang] || JS_PATTERNS;

  // Tokenize with overlap exclusion
  const tokens = tokenize(text, patterns);

  // Apply colors
  for (const token of tokens) {
    const color = colors[token.type] || colors.default;
    textNode.setRangeFills(token.start, token.end, [{ type: 'SOLID', color }]);
  }
}
