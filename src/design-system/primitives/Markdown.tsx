import ReactMarkdown from 'react-markdown';

import { css } from '@emotion/css';
import remarkGfm from 'remark-gfm';

import { ExternalLink } from '../internal/ExternalLink';
import { theme } from '../theme';

const { color, corner, space, text, weight } = theme;

type MarkdownProps = {
  /** What a person wrote, as Markdown. HTML in it is shown as text. */
  children: string;
  align?: 'start' | 'center' | 'end';
};

const markdownClass = css({
  overflowWrap: 'anywhere',
  '& > * + *': { marginTop: space[12] },
  '& :is(h1, h2, h3, h4)': {
    fontSize: text.title,
    fontWeight: weight.medium,
    lineHeight: space[24],
    letterSpacing: '-0.02em',
  },
  '& :is(h3, h4)': { fontSize: text.body },
  '& strong': { fontWeight: weight.medium },
  '& :is(ul, ol)': { display: 'grid', gap: space[4], paddingLeft: space[20] },
  '& ul': { listStyle: 'disc' },
  '& ol': { listStyle: 'decimal' },
  '& li::marker': { color: color.inkFaint },
  '& blockquote': {
    margin: 0,
    paddingLeft: space[12],
    borderLeft: `2px solid ${color.line}`,
    color: color.inkMid,
  },
  '& code': {
    padding: `${space[2]} ${space[4]}`,
    borderRadius: corner.check,
    background: color.fill,
    fontSize: text.small,
  },
  '& pre': { overflowX: 'auto' },
  '& table': { borderCollapse: 'collapse' },
  '& :is(th, td)': {
    padding: `${space[4]} ${space[12]} ${space[4]} 0`,
    borderBottom: `1px solid ${color.line}`,
    fontWeight: weight.regular,
    textAlign: 'start',
  },
  '& a': {
    color: color.inkMid,
    textDecoration: 'underline',
    textDecorationThickness: '1px',
    textUnderlineOffset: '4px',
  },
  '& hr': { height: '1px', border: 0, background: color.line },
});

/** Notes and text cards, which people write in Markdown. */
export function Markdown({ children, align = 'start' }: MarkdownProps) {
  return (
    <div className={markdownClass} style={{ textAlign: align }}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{ a: ExternalLink }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
