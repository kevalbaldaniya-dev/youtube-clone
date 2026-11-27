import React from 'react';
import { cn } from '@/lib/formatters';

export const Button = React.forwardRef(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] select-none cursor-pointer';

    const variants = {
      primary: 'bg-[#F59E0B] hover:bg-[#D97706] text-black font-semibold shadow-sm hover:shadow',
      secondary: 'bg-[#181E2C] hover:bg-[#232B3E] text-[#F4F6FA] border border-[#232B3E]',
      outline: 'border border-[#232B3E] hover:border-[#9CA6B8] text-[#F4F6FA] hover:bg-[#181E2C]',
      ghost: 'text-[#9CA6B8] hover:text-[#F4F6FA] hover:bg-[#181E2C]/60',
      danger: 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm',
      favorite: 'bg-[#FB7185]/20 hover:bg-[#FB7185]/30 text-[#FB7185] border border-[#FB7185]/30',
    };

    const sizes = {
      sm: 'text-xs px-2.5 py-1.5 h-8 gap-1.5 min-w-[36px]',
      md: 'text-sm px-4 py-2 h-10 gap-2 min-w-[44px]',
      lg: 'text-base px-5 py-2.5 h-12 gap-2.5 min-w-[48px]',
      icon: 'h-10 w-10 p-0',
      iconSm: 'h-8 w-8 p-0',
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : (
          leftIcon
        )}
        {children}
        {!isLoading && rightIcon}
      </button>
    );
  }
);
Button.displayName = 'Button';

export const Input = React.forwardRef(
  ({ className, error, leftIcon, rightIcon, ...props }, ref) => {
    return (
      <div className="relative w-full">
        {leftIcon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA6B8] pointer-events-none">
            {leftIcon}
          </div>
        )}
        <input
          ref={ref}
          className={cn(
            'w-full bg-[#11151F] border border-[#232B3E] text-[#F4F6FA] placeholder-[#9CA6B8]/60 text-sm rounded-lg px-3.5 py-2.5 transition-colors focus:outline-none focus:border-[#F59E0B] focus:ring-1 focus:ring-[#F59E0B]',
            leftIcon && 'pl-10',
            rightIcon && 'pr-10',
            error && 'border-rose-500 focus:border-rose-500 focus:ring-rose-500',
            className
          )}
          {...props}
        />
        {rightIcon && (
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9CA6B8]">
            {rightIcon}
          </div>
        )}
        {error && <p className="text-xs text-rose-500 mt-1 font-medium">{error}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';

export function Badge({ children, variant = 'default', className }) {
  const variants = {
    default: 'bg-[#181E2C] text-[#9CA6B8] border border-[#232B3E]',
    accent: 'bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30',
    favorite: 'bg-[#FB7185]/15 text-[#FB7185] border border-[#FB7185]/30',
    success: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
    outline: 'border border-[#232B3E] text-[#9CA6B8]',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold tabular-nums',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div
        className={cn(
          'w-full bg-[#11151F] border border-[#232B3E] rounded-xl shadow-2xl overflow-hidden p-6',
          maxWidth
        )}
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#232B3E]">
          <h3 className="text-lg font-bold text-[#F4F6FA]">{title}</h3>
          <button
            onClick={onClose}
            className="text-[#9CA6B8] hover:text-[#F4F6FA] p-1.5 rounded-lg hover:bg-[#181E2C] transition-colors"
          >
            ✕
          </button>
        </div>
        <div className="pt-4">{children}</div>
      </div>
    </div>
  );
}
