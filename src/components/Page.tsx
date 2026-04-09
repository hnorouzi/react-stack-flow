import React from 'react';
import type { PageProps } from '../types';

export const Page: React.FC<PageProps> = ({ children }) => {
  return <>{children}</>;
};

Page.displayName = 'Page';