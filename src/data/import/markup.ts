export type MarkupElement = {
  /** Without a namespace. */
  name: string;
  text: string;
  /** By their names without a namespace. */
  attributes: Record<string, string>;
  children: MarkupElement[];
};

const namedEntities: Record<string, string> = {
  lt: '<',
  gt: '>',
  amp: '&',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

function decodeEntities(text: string): string {
  return text.replace(
    /&(?:#(\d+)|#x([\da-f]+)|([a-z]+));/gi,
    (entity, decimal?: string, hex?: string, name?: string) => {
      if (name) return namedEntities[name.toLowerCase()] ?? entity;
      const code = decimal ? Number(decimal) : Number.parseInt(hex ?? '', 16);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
    },
  );
}

const tokens =
  /<!\[CDATA\[([\s\S]*?)\]\]>|<!--[\s\S]*?-->|<[?!][^>]*>|<(\/?)([^\s<>/]+)([^<>]*?)(\/?)>|([^<]+)/g;

function readAttributes(text: string): Record<string, string> {
  const attributes: Record<string, string> = {};
  for (const [, name = '', double, single] of text.matchAll(
    /([^\s=:]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g,
  )) {
    attributes[name] = decodeEntities(double ?? single ?? '');
  }
  return attributes;
}

/**
 * Reads XML, and the older SGML of OFX files, in which an element that holds a
 * value has no closing tag.
 */
export function parseMarkup(text: string): MarkupElement {
  const root: MarkupElement = {
    name: '',
    text: '',
    attributes: {},
    children: [],
  };
  const open = [root];
  const current = () => open.at(-1) ?? root;

  for (const [
    ,
    cdata,
    closing,
    tag,
    attributes = '',
    selfClosing,
    value,
  ] of text.matchAll(tokens)) {
    if (cdata !== undefined) current().text += cdata;
    else if (value !== undefined) {
      const text = decodeEntities(value);
      if (current().attributes.space === 'preserve') current().text += text;
      else if (value.trim() !== '') current().text += text.trim();
    } else if (tag !== undefined) {
      const name = tag.slice(tag.indexOf(':') + 1);
      if (closing) {
        const start = open.findLastIndex(element => element.name === name);
        if (start > 0) open.length = start;
        continue;
      }
      // A value that was never closed ends where the next element starts.
      if (current().text !== '' && open.length > 1) open.pop();
      const element: MarkupElement = {
        name,
        text: '',
        attributes: readAttributes(attributes),
        children: [],
      };
      current().children.push(element);
      if (!selfClosing) open.push(element);
    }
  }
  return root;
}

/** Every element with this name, wherever it is. */
export function findAll(
  { children }: MarkupElement,
  name: string,
): MarkupElement[] {
  return children.flatMap(child => [
    ...(child.name === name ? [child] : []),
    ...findAll(child, name),
  ]);
}

/** The first element at a path of names below this one. */
export function findPath(
  element: MarkupElement | undefined,
  ...path: string[]
): MarkupElement | undefined {
  return path.reduce<MarkupElement | undefined>(
    (found, name) => found?.children.find(child => child.name === name),
    element,
  );
}

export function textAt(
  element: MarkupElement | undefined,
  ...path: string[]
): string | null {
  return findPath(element, ...path)?.text || null;
}
