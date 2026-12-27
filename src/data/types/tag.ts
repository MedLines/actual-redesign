export type Tag = {
  id: string;
  /** Without the `#`. */
  tag: string;
  color: string | null;
  description: string | null;
  hidden: boolean;
};

export type NewTag = Pick<Tag, 'tag'> &
  Partial<Pick<Tag, 'color' | 'description'>>;

export type TagUpdate = Partial<Omit<Tag, 'id'>>;
