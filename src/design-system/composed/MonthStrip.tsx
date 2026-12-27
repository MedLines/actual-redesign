import { Fragment, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { MonthStripReturn } from '../internal/MonthStripReturn';
import * as styles from '../internal/monthStripStyles';
import { useMonthScroll } from '../internal/useMonthScroll';
import { IconButton } from '../primitives/IconButton';
import { PlainButton } from '../primitives/PlainButton';
import { Text } from '../primitives/Text';
import { VisuallyHidden } from '../primitives/VisuallyHidden';

import { formatMonth, yearOf } from '@/lib/months';

export type StripMonth = {
  /** `2026-12` */
  month: string;
  /** Something in it needs attention, for screen readers: `Overspent`. */
  alert?: string;
};

type MonthStripProps = {
  label: string;
  months: readonly StripMonth[];
  /** The month it is now. It gets a dot, and a way back when it is out of sight. */
  current?: string;
  /** The months that show. The first one is chosen, the rest stand beside it. */
  selected: readonly string[];
  onChange: (month: string) => void;
};

/** Months beside each other, with the year where it changes. Picks the month a page shows. It fills the width it gets, and its arrows go on to earlier and later months. */
export function MonthStrip({
  label,
  months,
  current,
  selected,
  onChange,
}: MonthStripProps) {
  const { t } = useTranslation();
  const stripRef = useRef<HTMLDivElement>(null);
  const { hasBefore, hasAfter, stuckYear, currentSide, turnPage, show, note } =
    useMonthScroll(stripRef, selected, months.length);
  const end =
    currentSide === 'end'
      ? styles.returnAfterClass
      : hasAfter
        ? styles.moreAfterClass
        : '';
  const isSeveral = selected.length > 1;
  const isShown = (month: string | undefined) =>
    isSeveral && month !== undefined && selected.includes(month);

  return (
    <div role="group" aria-label={label} className={styles.barClass}>
      <IconButton
        icon="chevron-left"
        label={t('Earlier months')}
        size="row"
        look="quiet"
        isDisabled={!hasBefore}
        onPress={() => turnPage(-1)}
      />
      <div className={styles.viewClass}>
        <div
          ref={stripRef}
          className={`${styles.stripClass} ${end}`}
          data-marks
          onScroll={note}
        >
          {months.map(({ month, alert }, index) => {
            const year = yearOf(month);
            const previous = months[index - 1]?.month;
            const next = months[index + 1]?.month;
            const startsYear =
              previous === undefined || yearOf(previous) !== year;
            const endsYear = next !== undefined && yearOf(next) !== year;
            const isChosen = month === selected[0];
            const isStuck = hasBefore && year === stuckYear;
            const looks = [
              styles.monthClass,
              isShown(month) && styles.shownClass,
              isShown(month) &&
                (startsYear || !isShown(previous)) &&
                styles.firstShownClass,
              isShown(month) &&
                (endsYear || !isShown(next)) &&
                styles.lastShownClass,
              isChosen && styles.chosenClass,
            ];
            return (
              <Fragment key={month}>
                {startsYear && (
                  <span
                    className={[
                      styles.yearClass,
                      isStuck && styles.stuckYearClass,
                      isStuck &&
                        currentSide === 'start' &&
                        styles.stuckYearWithReturnClass,
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    data-year={year}
                  >
                    <Text size="small" tone="mid" weight="medium">
                      {year}
                    </Text>
                  </span>
                )}
                <PlainButton
                  isCurrent={isChosen}
                  onPress={() => onChange(month)}
                >
                  <span
                    className={looks.filter(Boolean).join(' ')}
                    data-month={month}
                    data-now={month === current || undefined}
                    data-mark={isChosen || undefined}
                  >
                    <span className={styles.fullNameClass}>
                      {formatMonth(month, 'MMMM')}
                    </span>
                    <span className={styles.shortNameClass}>
                      {formatMonth(month, 'MMM')}
                    </span>
                    {alert !== undefined && (
                      <VisuallyHidden>{alert}</VisuallyHidden>
                    )}
                    {month === current && (
                      <span className={styles.currentClass} />
                    )}
                  </span>
                </PlainButton>
              </Fragment>
            );
          })}
        </div>
        {current !== undefined && currentSide !== null && (
          <MonthStripReturn
            month={current}
            side={currentSide}
            onPress={() => {
              onChange(current);
              show(current);
            }}
          />
        )}
      </div>
      <IconButton
        icon="chevron-right"
        label={t('Later months')}
        size="row"
        look="quiet"
        isDisabled={!hasAfter}
        onPress={() => turnPage(1)}
      />
    </div>
  );
}
