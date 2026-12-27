import {
  SearchField as AriaSearchField,
  Input,
  Label,
} from 'react-aria-components';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { media, theme } from '../theme';

import { Icon } from './Icon';
import { IconButton } from './IconButton';
import { VisuallyHidden } from './VisuallyHidden';

const { color, corner, size, space, text, weight } = theme;

type SearchFieldProps = {
  /** What it searches, `Search transactions`. Shown inside until you type. */
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Where it stands: on the page, on a card, or on its own as the big field of a dialog. */
  look?: 'page' | 'card' | 'large';
  /** As wide as what it stands in, among the fields of a dialog. */
  isFullWidth?: boolean;
  autoFocus?: boolean;
  onSubmit?: (value: string) => void;
};

const boxClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[8],
  minWidth: 0,
  height: size.field,
  padding: `0 ${space[4]} 0 ${space[16]}`,
  borderRadius: corner.full,
  color: color.inkDim,
  '&:focus-within': { outline: `2px solid ${color.focus}`, outlineOffset: 1 },
  '&[data-empty] button': { visibility: 'hidden' },
});
const looks = {
  page: css({
    width: '200px',
    background: color.card,
    boxShadow: `0 0 0 1px ${color.line}`,
    [media.phone]: { width: '100%' },
  }),
  card: css({
    width: '230px',
    background: color.fill,
    [media.phone]: { width: '100%' },
  }),
  large: css({
    height: space[48],
    background: color.fill,
    '& input': { fontSize: text.title },
  }),
};
const fullWidthClass = css({ '&&': { width: '100%' } });
const inputClass = css({
  flex: 1,
  minWidth: 0,
  height: '100%',
  padding: 0,
  border: 0,
  background: 'none',
  // The ring goes around the whole field.
  '&&': { outline: 'none' },
  color: color.ink,
  fontSize: text.field,
  fontWeight: weight.medium,
  textOverflow: 'ellipsis',
  '&::-webkit-search-cancel-button': { display: 'none' },
});

/** Finds things while you type. */
export function SearchField({
  label,
  value,
  onChange,
  look = 'page',
  isFullWidth = false,
  autoFocus,
  onSubmit,
}: SearchFieldProps) {
  const { t } = useTranslation();
  return (
    <AriaSearchField
      className={`${boxClass} ${looks[look]} ${isFullWidth ? fullWidthClass : ''}`}
      value={value}
      onChange={onChange}
      onSubmit={onSubmit}
      autoFocus={autoFocus}
    >
      <Icon name="search" size={18} />
      <VisuallyHidden>
        <Label>{label}</Label>
      </VisuallyHidden>
      <Input className={inputClass} placeholder={label} />
      <IconButton
        icon="close"
        label={t('Clear')}
        size="row"
        look="quiet"
        hasTooltip={false}
      />
    </AriaSearchField>
  );
}
