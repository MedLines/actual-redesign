import { useState } from 'react';
import { Button, Dialog, DialogTrigger, Popover } from 'react-aria-components';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { FieldFrame } from '../internal/FieldFrame';
import { MonthGrid } from '../internal/MonthGrid';
import { fieldBox, popoverSurface } from '../internal/styles';
import { theme } from '../theme';
import { useIsPhone } from '../useMedia';

import { Icon } from './Icon';
import { IconButton } from './IconButton';

import { formatMonth, yearOf } from '@/lib/months';

type MonthFieldProps = {
  label: string;
  /** `2026-12` */
  value: string;
  min?: string;
  max?: string;
  onChange: (month: string) => void;
};

const fieldClass = css({ minWidth: 0 });
const buttonClass = css({
  ...fieldBox(),
  gap: theme.space[8],
  letterSpacing: 'normal',
  cursor: 'pointer',
  '& svg': { marginLeft: 'auto', color: theme.color.inkMid },
});
const panelClass = css({
  ...popoverSurface,
  width: '304px',
  padding: theme.space[8],
  borderRadius: theme.corner.list,
});
const headerClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: theme.space[4],
  padding: `0 0 ${theme.space[8]} ${theme.space[8]}`,
  '& > strong': { marginRight: 'auto', fontWeight: theme.weight.medium },
  '& button': { color: 'inherit' },
});

/** A month, for the range of a report. For a day use `DateField`. */
export function MonthField({
  label,
  value,
  min,
  max,
  onChange,
}: MonthFieldProps) {
  const { t } = useTranslation();
  const isPhone = useIsPhone();
  const [year, setYear] = useState(Number(yearOf(value)));
  return (
    <div className={fieldClass}>
      <DialogTrigger
        onOpenChange={isOpen => {
          if (isOpen) setYear(Number(yearOf(value)));
        }}
      >
        <FieldFrame label={label}>
          <Button className={buttonClass}>
            {formatMonth(value, isPhone ? 'MMM yyyy' : 'MMMM yyyy')}
            <Icon name="calendar" size={16} />
          </Button>
        </FieldFrame>
        <Popover
          className={panelClass}
          placement="bottom start"
          offset={6}
          containerPadding={12}
        >
          <Dialog aria-label={label} className={css({ outline: 'none' })}>
            {({ close }) => (
              <>
                <header className={headerClass}>
                  <strong>{year}</strong>
                  <IconButton
                    icon="chevron-left"
                    label={t('Previous year')}
                    size="row"
                    look="quiet"
                    hasTooltip={false}
                    onPress={() => setYear(year - 1)}
                  />
                  <IconButton
                    icon="chevron-right"
                    label={t('Next year')}
                    size="row"
                    look="quiet"
                    hasTooltip={false}
                    onPress={() => setYear(year + 1)}
                  />
                </header>
                <MonthGrid
                  year={String(year)}
                  value={value}
                  min={min}
                  max={max}
                  onChange={month => {
                    onChange(month);
                    close();
                  }}
                />
              </>
            )}
          </Dialog>
        </Popover>
      </DialogTrigger>
    </div>
  );
}
