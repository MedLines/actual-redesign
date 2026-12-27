export type GridPlace = { x: number; y: number };
export type GridSize = { width: number; height: number };
export type GridArea = GridPlace & GridSize;

export const gridColumns = 12;
export const gridRowHeight = 152;
export const gridGap = 12;

const smallest: GridSize = { width: 2, height: 1 };
const between = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value));

/** Moves an area by whole columns and rows, and keeps it on the grid. */
export const movedBy = (area: GridArea, columns: number, rows: number) => ({
  ...area,
  x: between(area.x + columns, 0, gridColumns - area.width),
  y: Math.max(0, area.y + rows),
});

export const resizedBy = (area: GridArea, columns: number, rows: number) => ({
  ...area,
  width: between(area.width + columns, smallest.width, gridColumns - area.x),
  height: Math.max(smallest.height, area.height + rows),
});

export const isSameArea = (one: GridArea, other: GridArea) =>
  one.x === other.x &&
  one.y === other.y &&
  one.width === other.width &&
  one.height === other.height;
