import { type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { Place } from '../shared/useMoneyMoves';

import { useOpener } from './useOpener';
import { usePlacePicture } from './usePlacePicture';

import {
  AmountField,
  Dialog,
  PickGrid,
  SearchField,
  Stack,
  Text,
} from '@/design-system';

/** With more places than this a search field helps. */
const SEARCH_FROM = 24;

export type PlaceWithAmount = Place & { amount: number };

type PlaceDialogProps = {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  /** What is filled in at first. */
  startAmount: number;
  places: readonly PlaceWithAmount[];
  /** Moves the money. What it returns is still needed, and keeps the dialog open. */
  onPick: (place: PlaceWithAmount, amount: number) => Promise<number>;
  children?: ReactNode;
};

/** An amount and the places it can come from or go to. One press moves it. */
export function PlaceDialog({
  title,
  isOpen,
  onClose,
  startAmount,
  places,
  onPick,
  children,
}: PlaceDialogProps) {
  const { t } = useTranslation();
  const opener = useOpener();
  const pictureOf = usePlacePicture();
  const [amount, setAmount] = useState<number | null>(startAmount || null);
  const [error, setError] = useState<string>();
  const [search, setSearch] = useState('');
  const [isMoving, setIsMoving] = useState(false);

  const pick = async (id: string) => {
    const place = places.find(each => each.id === id);
    if (!place || isMoving) return;
    if (amount === null || amount <= 0) {
      setError(t('Type an amount above zero.'));
      return;
    }
    setIsMoving(true);
    const missing = await onPick(place, amount);
    setIsMoving(false);
    if (missing > 0) setAmount(missing);
    else onClose();
  };

  const found = places.filter(({ name }) =>
    name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <Dialog
      title={title}
      size="large"
      isOpen={isOpen}
      onOpenChange={onClose}
      anchorRef={opener}
    >
      <Stack gap={12}>
        <AmountField
          label={t('Amount')}
          look="bar"
          value={amount}
          onChange={value => {
            setAmount(value);
            setError(undefined);
          }}
          error={error}
          autoFocus
        />
        {places.length > SEARCH_FROM && (
          <SearchField
            label={t('Search categories')}
            look="card"
            value={search}
            onChange={setSearch}
          />
        )}
        {found.length > 0 ? (
          <PickGrid
            label={title}
            items={found.map(place => ({
              ...place,
              picture: pictureOf(place),
            }))}
            onPick={id => void pick(id)}
          />
        ) : (
          <Text as="p" tone="mid">
            {places.length === 0
              ? t('No category has money to give.')
              : t('No categories found.')}
          </Text>
        )}
        {children}
      </Stack>
    </Dialog>
  );
}
