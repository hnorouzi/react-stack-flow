import { ReactNode, ComponentType } from 'react';

export interface ComponentConfig {
  component: ComponentType<any>;
  exitAnimation?: string;
  enterAnimation?: string;
  props?: Record<string, any> | ((params: Record<string, any>) => Record<string, any>);
}

export interface PageConfig {
  components: ComponentConfig[];
}

export interface StackFlowProps {
  initialPage: string;
  pages: Record<string, PageConfig>;
  duration?: number;
  onPageChange?: (pageName: string) => void;
  // جدید: تنظیمات لینک عمیق
  deepLink?: {
    enabled: boolean;
    paramName?: string;        // نام پارامتر در URL (مثلاً 'product', 'post', 'id')
    targetPage?: string;       // صفحه مقصد (مثلاً 'product')
    getItem?: (id: string | number) => any;  // تابع برای پیدا کردن آیتم بر اساس id
  };
}

export interface PageProps {
  name: string;
  children: ReactNode;
  exitAnimation?: string;
  enterAnimation?: string;
}

export interface StackFlowContextType {
  currentPage: string;
  goTo: (pageName: string, params?: Record<string, any>) => void;
  goBack: () => void;
  canGoBack: boolean;
  direction: 'forward' | 'back';
  params: Record<string, any>;
  getShareableLink: (pageName: string, params?: Record<string, any>) => string;
  deepLink?: {
    enabled: boolean;
    paramName?: string;
    targetPage?: string;
    getItem?: (id: string | number) => any;
  };
}