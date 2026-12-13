import { cn } from '@/lib/utils';
import { EventFocus, FOCUS_LEVELS } from '@/lib/types';

interface FocusBadgeProps {
  /** The event's focus level; nothing is rendered when it is null. */
  focus: EventFocus | null | undefined;
  className?: string;
}

/**
 * Small pill showing how central logistics is to an event
 * (core logistics, adjacent, or customer industry).
 */
export function FocusBadge({ focus, className }: FocusBadgeProps) {
  const level = FOCUS_LEVELS.find((l) => l.value === focus);
  if (!level) return null;
  return (
    <span
      className={cn('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium', level.badgeClass, className)}
      title="Logistics focus"
    >
      {level.label}
    </span>
  );
}
