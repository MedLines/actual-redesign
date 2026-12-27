import { theme } from '../../theme';

import { isInSight } from './picture';
import { play } from './play';
import { wasPressed } from './watch';

/** When the money is nearly there, so the amount rolls as it lands. */
const LANDS_AFTER = 240;
/** Long enough for the digits to have rolled. */
const SETTLED_AFTER = 1000;

const placeOf = (id: string) =>
  [
    ...document.querySelectorAll<HTMLElement>(
      `[data-money="${CSS.escape(id)}"]`,
    ),
  ].find(element => isInSight(element.getBoundingClientRect()));

/** Shows money that travels from one `Amount` to another, by their `place`. The amount it lands on rolls when it arrives. */
export function sendMoney(from: string, to: string, text: string): void {
  const start = placeOf(from)?.getBoundingClientRect();
  const target = placeOf(to);
  if (!start || !target || !wasPressed()) return;
  const end = target.getBoundingClientRect();

  const across = document.createElement('div');
  const down = document.createElement('div');
  across.setAttribute('aria-hidden', 'true');
  across.append(down);
  down.textContent = text;
  Object.assign(across.style, {
    position: 'fixed',
    zIndex: '120',
    left: `${start.left + start.width / 2}px`,
    top: `${start.top + start.height / 2}px`,
    pointerEvents: 'none',
  });
  Object.assign(down.style, {
    padding: `${theme.space[4]} ${theme.space[12]}`,
    borderRadius: theme.corner.full,
    background: theme.color.popover,
    color: theme.color.onPopover,
    fontSize: theme.text.small,
    fontWeight: theme.weight.medium,
    fontVariantNumeric: 'tabular-nums',
    translate: '-50% -50%',
    whiteSpace: 'nowrap',
  });
  document.body.append(across);

  // Across and down at different speeds, so it travels in a curve.
  const x = end.left + end.width / 2 - start.left - start.width / 2;
  const y = end.top + end.height / 2 - start.top - start.height / 2;
  const still = { transform: 'none' };
  const travel = { time: 'sheet', fill: 'both' } as const;
  const movement = play(
    across,
    still,
    { transform: `translateX(${x}px)` },
    { ...travel, curve: 'move' },
  );
  if (!movement) {
    across.remove();
    return;
  }
  play(
    down,
    still,
    { transform: `translateY(${y}px)` },
    { ...travel, curve: 'sheet' },
  );
  target.style.setProperty('--roll-delay', `${LANDS_AFTER}ms`);
  movement.onfinish = () => {
    play(down, { opacity: 1 }, { opacity: 0 }, { time: 'fast', fill: 'both' });
    setTimeout(() => across.remove(), LANDS_AFTER);
  };
  setTimeout(() => target.style.removeProperty('--roll-delay'), SETTLED_AFTER);
}
