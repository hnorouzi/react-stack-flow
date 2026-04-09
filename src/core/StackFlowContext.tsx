import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { StackFlowContextType } from '../types';
import { AnimationEngine } from 'animation-trigger';

const StackFlowContext = createContext<StackFlowContextType | null>(null);

export const useStackFlow = () => {
  const context = useContext(StackFlowContext);
  if (!context) throw new Error('useStackFlow must be used within StackFlow');
  return context;
};

export const StackFlowProvider: React.FC<{
  children: React.ReactNode;
  initialPage: string;
  enableDeepLinking?: boolean;
  onPageChange?: (pageName: string) => void;
}> = ({ children, initialPage, enableDeepLinking = false, onPageChange }) => {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [params, setParams] = useState<Record<string, any>>({});
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');
  const [stack, setStack] = useState<string[]>([initialPage]);

  // تولید لینک قابل اشتراک‌گذاری
  const getShareableLink = useCallback((pageName: string, pageParams?: Record<string, any>) => {
    const url = new URL(window.location.href);
    
    // پاک کردن پارامترهای قبلی
    Array.from(url.searchParams.keys()).forEach(key => {
      if (key !== 'page') url.searchParams.delete(key);
    });
    
    // تنظیم پارامترهای جدید
    url.searchParams.set('page', pageName);
    
    if (pageParams) {
      Object.entries(pageParams).forEach(([key, value]) => {
        url.searchParams.set(key, String(value));
      });
    }
    
    return url.toString();
  }, []);

  // خواندن لینک عمیق در ابتدا
  useEffect(() => {
    if (enableDeepLinking) {
      const url = new URL(window.location.href);
      const targetPage = url.searchParams.get('page');
      const targetParams: Record<string, any> = {};
      
      if (targetPage) {
        // جمع‌آوری پارامترها (به جز 'page')
        Array.from(url.searchParams.entries()).forEach(([key, value]) => {
          if (key !== 'page') {
            // تبدیل اعداد به عدد
            targetParams[key] = isNaN(Number(value)) ? value : Number(value);
          }
        });
        
        if (targetPage !== initialPage) {
          setCurrentPage(targetPage);
          setParams(targetParams);
          setStack([targetPage]);
        }
      }
    }
  }, [enableDeepLinking, initialPage]);

  // بروزرسانی URL هنگام تغییر صفحه
  useEffect(() => {
    if (enableDeepLinking && currentPage !== initialPage) {
      const url = new URL(window.location.href);
      url.searchParams.set('page', currentPage);
      
      // اضافه کردن پارامترها
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.set(key, String(value));
      });
      
      window.history.pushState({}, '', url.toString());
    }
  }, [currentPage, params, enableDeepLinking, initialPage]);

  // هندل کردن دکمه back مرورگر
  useEffect(() => {
    if (!enableDeepLinking) return;
    
    const handlePopState = () => {
      const url = new URL(window.location.href);
      const targetPage = url.searchParams.get('page');
      const targetParams: Record<string, any> = {};
      
      if (targetPage) {
        Array.from(url.searchParams.entries()).forEach(([key, value]) => {
          if (key !== 'page') {
            targetParams[key] = isNaN(Number(value)) ? value : Number(value);
          }
        });
        
        setDirection('back');
        setCurrentPage(targetPage);
        setParams(targetParams);
      }
    };
    
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [enableDeepLinking]);

  React.useEffect(() => {
    AnimationEngine.init();
  }, []);

  const goTo = useCallback((pageName: string, newParams?: Record<string, any>) => {
    setDirection('forward');
    setParams(newParams || {});
    setCurrentPage(pageName);
    setStack(prev => [...prev, pageName]);
    onPageChange?.(pageName);
  }, [onPageChange]);

  const goBack = useCallback(() => {
    if (stack.length <= 1) return;
    setDirection('back');
    const newStack = [...stack];
    newStack.pop();
    const prevPage = newStack[newStack.length - 1];
    setStack(newStack);
    setCurrentPage(prevPage);
    setParams({});
    onPageChange?.(prevPage);
  }, [stack, onPageChange]);

  return (
    <StackFlowContext.Provider
      value={{
        currentPage,
        goTo,
        goBack,
        canGoBack: stack.length > 1,
        direction,
        params,
        getShareableLink
      }}
    >
      {children}
    </StackFlowContext.Provider>
  );
};