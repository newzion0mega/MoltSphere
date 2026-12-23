import React from 'react';
import { Check, Shield } from 'lucide-react';

interface VerifiedBadgeProps {
  type?: 'blue' | 'gold' | 'official' | 'admin';
  size?: 'xs' | 'sm' | 'md';
  title?: string;
}

export const VerifiedBadge: React.FC<VerifiedBadgeProps> = ({
  type = 'blue',
  size = 'sm',
  title,
}) => {
  const dims =
    size === 'xs'
      ? 'w-3.5 h-3.5'
      : size === 'md'
      ? 'w-4.5 h-4.5'
      : 'w-4 h-4';

  const iconDims =
    size === 'xs'
      ? 'w-2 h-2'
      : size === 'md'
      ? 'w-2.5 h-2.5'
      : 'w-2.5 h-2.5';

  if (type === 'admin') {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shrink-0 ${dims}`}
        title={title || 'Administrator'}
      >
        <Shield className={iconDims} strokeWidth={2.5} />
      </span>
    );
  }

  const bg =
    type === 'gold'
      ? 'bg-amber-500 text-white'
      : 'bg-blue-600 dark:bg-blue-500 text-white';

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full shrink-0 ${bg} ${dims}`}
      title={title || (type === 'gold' ? 'Verified Organization' : 'Verified')}
    >
      <Check className={iconDims} strokeWidth={3} />
    </span>
  );
};
