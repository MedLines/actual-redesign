import { useRef, useState } from 'react';
import {
  TextField as AriaTextField,
  Button,
  Input,
  Popover,
} from 'react-aria-components';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';
import { isValid, parse } from 'date-fns';

import { FieldFrame, type FieldProps } from '../internal/FieldFrame';
import { fieldBox, popoverSurface, type FieldLook } from '../internal/styles';
import { theme } from '../theme';

import { Calendar } from './Calendar';
import { useFormat } from './FormatProvider';
import { Icon } from './Icon';

import { formatDay, fromDate, isDay } from '@/lib/dates';

type DateFieldProps = FieldProps & {
  /** `2026-12-26` */
  value: string | null;
  min?: string;
  max?: string;
  /** `row` stands in a table: `Dec 26`, and a click opens the calendar. */
  look?: FieldLook;
  onChange: (day: string) => void;
};

const boxClass = css({ position: 'relative' });
const inputClass = {
  box: css({ ...fieldBox('box'), paddingRight: theme.space[40] }),
  row: css(fieldBox('row')),
};
const openClass = css({
  position: 'absolute',
  insetBlock: 0,
  right: 0,
  display: 'grid',
  placeItems: 'center',
  width: theme.space[40],
  borderRadius: theme.corner.field,
  color: theme.color.inkMid,
  cursor: 'pointer',
});
const panelClass = css({
  ...popoverSurface,
  borderRadius: theme.corner.list,
  overflow: 'hidden',
});

/** Reads what a person types: the pattern of the budget first, then without a year, as `Dec 26` or as `2026-12-26`. */
function readDay(typed: string, pattern: string): string | null {
  const text = typed.trim();
  if (isDay(text)) return text;
  const withoutYear = pattern.replace(/[-./]?yyyy[-./]?/, '');
  const patterns = [
    pattern,
    pattern.replace('yyyy', 'yy'),
    withoutYear,
    'MMM d',
    'MMM d, yyyy',
  ];
  for (const format of patterns) {
    const date = parse(text, format, new Date());
    if (isValid(date) && date.getFullYear() > 1900) return fromDate(date);
  }
  return null;
}

/** `Dec 26`, with the year when it is another one. */
const shortDay = (day: string) =>
  formatDay(
    day,
    day.slice(0, 4) === fromDate(new Date()).slice(0, 4)
      ? 'MMM d'
      : 'MMM d, yyyy',
  );

/** A date, typed the way the budget writes dates or picked from our calendar. */
export function DateField({
  value,
  min,
  max,
  look = 'box',
  onChange,
  isDisabled,
  isRequired,
  error,
  ...frame
}: DateFieldProps) {
  const { t } = useTranslation();
  const { datePattern, formatDate } = useFormat();
  const boxRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [isUnreadable, setIsUnreadable] = useState(false);
  // Opened from the field you keep typing, opened from the button you go into the calendar.
  const [openedFrom, setOpenedFrom] = useState<'field' | 'button' | null>(null);

  const finish = () => {
    if (draft === null) return;
    const day = readDay(draft, datePattern);
    if (day === null) {
      setIsUnreadable(true);
      return;
    }
    setDraft(null);
    if (day !== value) onChange(day);
  };
  const message =
    error ??
    (isUnreadable
      ? t('Write the date as {{example}}', {
          example: formatDate('2026-12-31'),
        })
      : undefined);

  const shown = look === 'row' ? shortDay : formatDate;

  return (
    <AriaTextField
      value={draft ?? (value === null ? '' : shown(value))}
      onChange={next => {
        setDraft(next);
        setIsUnreadable(false);
      }}
      onBlur={finish}
      onKeyDown={event => {
        if (event.key === 'Enter') finish();
        if (event.key === 'ArrowDown' && event.altKey) setOpenedFrom('button');
        if (event.key === 'Escape' && openedFrom !== null) {
          setOpenedFrom(null);
          return;
        }
        event.continuePropagation();
      }}
      isDisabled={isDisabled}
      isRequired={isRequired}
      isInvalid={message !== undefined}
      validationBehavior="aria"
    >
      <FieldFrame {...frame} error={message}>
        <div ref={boxRef} className={boxClass}>
          <Input
            className={inputClass[look]}
            autoComplete="off"
            onClick={() => setOpenedFrom('field')}
            onFocus={event => {
              if (look === 'row') event.currentTarget.select();
            }}
          />
          {look === 'box' && (
            <Button
              className={openClass}
              aria-label={t('Open calendar')}
              aria-haspopup="dialog"
              aria-expanded={openedFrom !== null}
              isDisabled={isDisabled}
              onPress={() =>
                setOpenedFrom(openedFrom === null ? 'button' : null)
              }
            >
              <Icon name="calendar" size={16} />
            </Button>
          )}
          <Popover
            className={panelClass}
            isOpen={openedFrom !== null}
            onOpenChange={isOpen => {
              if (!isOpen) setOpenedFrom(null);
            }}
            triggerRef={boxRef}
            placement="bottom start"
            offset={6}
            containerPadding={12}
            isNonModal
          >
            <div role="dialog" aria-label={frame.label}>
              <Calendar
                label={frame.label}
                value={value}
                autoFocus={openedFrom === 'button'}
                min={min}
                max={max}
                onChange={day => {
                  setDraft(null);
                  setIsUnreadable(false);
                  setOpenedFrom(null);
                  onChange(day);
                }}
              />
            </div>
          </Popover>
        </div>
      </FieldFrame>
    </AriaTextField>
  );
}
