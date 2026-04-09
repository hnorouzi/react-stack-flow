import React from 'react';
import { useFlow } from '../hooks/useFlow';

interface LinkProps {
  to: string;
  children: React.ReactNode;
  params?: Record<string, any>;
  className?: string;
  onClick?: () => void;
}

export const Link: React.FC<LinkProps> = ({ to, children, params, className, onClick }) => {
  const { goTo } = useFlow();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    onClick?.();
    goTo(to, params);
  };

  return (
    <a href="#" onClick={handleClick} className={className}>
      {children}
    </a>
  );
};