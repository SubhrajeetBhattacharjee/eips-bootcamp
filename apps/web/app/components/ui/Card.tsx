import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
  glass?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className = '', hoverable = false, glass = false }) => {
  const baseStyles = 'rounded-2xl border-2 border-[#e5e7eb] dark:border-white/15 bg-card p-5 transition-all duration-200';
  const glassStyles = glass ? 'shadow-[4px_4px_0px_#0e7955] dark:shadow-[4px_4px_0px_rgba(97,217,185,0.25)]' : 'shadow-sm';
  const hoverStyles = hoverable ? 'hover:-translate-y-0.5 hover:border-[#075945]/50 dark:hover:border-[#61d9b9]/40' : '';

  return (
    <div className={`${baseStyles} ${glassStyles} ${hoverStyles} ${className}`}>
      {children}
    </div>
  );
};
