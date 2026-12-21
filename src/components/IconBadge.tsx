import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface IconBadgeProps {
  icon: LucideIcon;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'teal' | 'danger' | 'warning';
  className?: string;
}

export const IconBadge: React.FC<IconBadgeProps> = ({
  icon: Icon,
  size = 'md',
  variant = 'teal',
  className = '',
}) => {
  const sizeClasses =
    size === 'sm'
      ? 'h-8 w-8 rounded-md'
      : size === 'lg'
        ? 'h-11 w-11 rounded-lg'
        : 'h-9 w-9 rounded-md';

  const iconSizeClasses =
    size === 'sm'
      ? 'h-4 w-4'
      : size === 'lg'
        ? 'h-5 w-5'
        : 'h-5 w-5';

  const bgClasses =
    variant === 'danger'
      ? 'bg-red-600 text-white'
      : variant === 'warning'
        ? 'bg-amber-600 text-white'
        : 'bg-teal-700 text-white';

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 ${sizeClasses} ${bgClasses} ${className}`}
    >
      <Icon className={iconSizeClasses} strokeWidth={2.2} />
    </span>
  );
};
