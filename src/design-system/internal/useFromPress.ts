import { useState, type CSSProperties } from 'react';

import { pressedAt } from './movement/watch';

/** How much of the way from the press it shows. */
const SHARE = 0.06;
const FURTHEST = 24;

const part = (length: number) =>
  `${Math.round(Math.max(-FURTHEST, Math.min(FURTHEST, length * SHARE)))}px`;

function wayFromPress(): CSSProperties {
  const press = pressedAt();
  if (!press) return {};
  return {
    '--from-x': part(press.x - window.innerWidth / 2),
    '--from-y': part(press.y - window.innerHeight / 2),
  } as CSSProperties;
}

/** Lets what opens in the middle of the window come from the side of the press that opened it, and go back there. For `motion.dialogIn`. */
export function useFromPress(isOpen: boolean): CSSProperties {
  const [wasOpen, setWasOpen] = useState(isOpen);
  const [way, setWay] = useState(wayFromPress);
  if (wasOpen !== isOpen) {
    setWasOpen(isOpen);
    if (isOpen) setWay(wayFromPress());
  }
  return way;
}
