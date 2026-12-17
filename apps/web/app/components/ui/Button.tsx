import React from 'react';
import Link from 'next/link';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  href?: string;
  download?: boolean | string;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', size = 'md', href, download, isLoading, leftIcon, rightIcon, children, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center gap-2 rounded-xl font-bold transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]';
    
    const variants = {
      primary: 'bg-[#064a3a] hover:bg-[#043328] text-white dark:bg-[#61d9b9] dark:hover:bg-[#48d6b2] dark:text-[#06100e] shadow-md',
      secondary: 'bg-muted hover:bg-accent text-foreground border border-border',
      outline: 'bg-white dark:bg-transparent border-2 border-[#e5e7eb] dark:border-white/20 hover:border-[#075945] dark:hover:border-[#61d9b9] text-foreground',
      ghost: 'bg-transparent hover:bg-accent text-muted-foreground hover:text-foreground',
      danger: 'bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/25',
    };

    const sizes = {
      sm: 'px-4 py-2 text-xs',
      md: 'px-6 py-3 text-sm',
      lg: 'px-8 py-4 text-base',
      icon: 'p-2',
    };

    const combinedStyles = `${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`;

    const content = (
      <>
        {isLoading ? (
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : (
          <>
            {leftIcon}
            {children}
            {rightIcon}
          </>
        )}
      </>
    );

    if (href) {
      if (download !== undefined) {
        return (
          <a href={href} download={download || undefined} className={combinedStyles}>
            {content}
          </a>
        );
      }

      return (
        <Link href={href} className={combinedStyles}>
          {content}
        </Link>
      );
    }

    return (
      <button ref={ref} className={combinedStyles} disabled={isLoading} {...props}>
        {content}
      </button>
    );
  }
);

Button.displayName = 'Button';
