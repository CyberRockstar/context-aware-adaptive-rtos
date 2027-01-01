import React from 'react';

export interface ButtonProps {
  variant?: 'primary' | 'ghost' | 'danger' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  className?: string;
  onClick?: () => void;
  children: React.ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  disabled = false,
  className,
  onClick,
  children,
}: ButtonProps) {
  const base = 'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';

  const variants = {
    primary: {
      base: 'bg-electric-600 text-white hover:bg-electric-700',
      hover: 'bg-electric-700',
    },
    ghost: {
      base: 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800',
      hover: 'bg-slate-100 dark:hover:bg-slate-800',
    },
    danger: {
      base: 'bg-red-600 text-white hover:bg-red-700',
      hover: 'bg-red-700',
    },
    secondary: {
      base: 'bg-slate-200 dark:bg-slate-800 text-slate-950 dark:text-slate-100 hover:bg-slate-300 dark:hover:bg-slate-700',
      hover: 'bg-slate-300 dark:hover:bg-slate-700',
    },
  };

  const variantStyles = variants[variant];
  const sizeStyles = size === 'sm'
    ? 'px-2.5 py-1.5 text-sm'
    : size === 'lg'
    ? 'px-6 py-3 text-lg'
    : 'px-4 py-2 text-sm';

  const disabledStyles = disabled ? 'opacity-50 cursor-not-allowed' : '';

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={[
        base,
        variantStyles.base,
        disabledStyles,
        sizeStyles,
        className,
      ].filter(Boolean).join(' ')}
    >
      {children}
    </button>
  );
}
