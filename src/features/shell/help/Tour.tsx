import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useTourSteps } from './useTourSteps';

import {
  Button,
  CategoryIcon,
  Dialog,
  StepIndicator,
  Switched,
  Text,
} from '@/design-system';

export function Tour({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const steps = useTourSteps();
  const [index, setIndex] = useState(0);
  const step = steps[index];
  const isLast = index === steps.length - 1;
  if (!step) return null;
  return (
    <Dialog
      title={step.title}
      picture={<CategoryIcon hue={step.hue} icon={step.icon} size={40} />}
      isOpen={isOpen}
      onOpenChange={onClose}
      actions={
        <>
          {index > 0 && (
            <Button size="large" onPress={() => setIndex(index - 1)}>
              {t('Back')}
            </Button>
          )}
          <Button
            variant="main"
            size="large"
            onPress={() => (isLast ? onClose() : setIndex(index + 1))}
          >
            {isLast ? t('Start budgeting') : t('Next')}
          </Button>
        </>
      }
    >
      <Switched id={step.title} order={index} axis="z">
        <Text as="p" tone="mid">
          {step.text}
        </Text>
      </Switched>
      <StepIndicator current={index + 1} total={steps.length} />
    </Dialog>
  );
}
