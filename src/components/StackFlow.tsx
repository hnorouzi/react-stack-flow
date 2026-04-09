import React, { useRef, useEffect, useState } from 'react';
import { StackFlowProvider, useStackFlow } from '../core/StackFlowContext';
import type { StackFlowProps } from '../types';
import { AnimationEngine } from 'animation-trigger';

const StackFlowInner: React.FC<{ pages: StackFlowProps['pages']; duration: number }> = ({ pages, duration }) => {
  const { currentPage, params } = useStackFlow();
  const [displayedPage, setDisplayedPage] = useState(currentPage);
  const prevPageRef = useRef(currentPage);
  const containerRefs = useRef<Map<string, Map<number, HTMLDivElement>>>(new Map());
  const isAnimating = useRef(false);

  const getRef = (pageName: string, idx: number) => (el: HTMLDivElement | null) => {
    if (!el) return;
    if (!containerRefs.current.has(pageName)) {
      containerRefs.current.set(pageName, new Map());
    }
    const pageMap = containerRefs.current.get(pageName)!;
    if (!pageMap.has(idx)) {
      pageMap.set(idx, el);
    }
  };

  useEffect(() => {
    if (prevPageRef.current === currentPage) return;
    if (isAnimating.current) return;

    isAnimating.current = true;

    const prevPage = prevPageRef.current;
    const newPage = currentPage;

    const prevComponents = pages[prevPage]?.components || [];
    const newComponents = pages[newPage]?.components || [];

    // مخفی کردن صفحه جدید
    newComponents.forEach((_, idx) => {
      const el = containerRefs.current.get(newPage)?.get(idx);
      if (el) el.style.display = 'none';
    });

    let exitCompleted = 0;
    const exitCount = prevComponents.filter(c => c.exitAnimation).length;

    const startEnter = () => {
      setDisplayedPage(newPage);
      
      setTimeout(() => {
        let enterCompleted = 0;
        const enterCount = newComponents.filter(c => c.enterAnimation).length;
        
        if (enterCount === 0) {
          isAnimating.current = false;
          prevPageRef.current = newPage;
          return;
        }
        
        newComponents.forEach((comp, idx) => {
          const el = containerRefs.current.get(newPage)?.get(idx);
          if (el && comp.enterAnimation) {
            el.style.display = 'block';
            AnimationEngine.enter(el, comp.enterAnimation, {
              duration: duration,
              onComplete: () => {
                enterCompleted++;
                if (enterCompleted === enterCount) {
                  isAnimating.current = false;
                  prevPageRef.current = newPage;
                }
              }
            });
          } else if (el) {
            el.style.display = 'block';
            enterCompleted++;
            if (enterCompleted === enterCount) {
              isAnimating.current = false;
              prevPageRef.current = newPage;
            }
          }
        });
      }, 50);
    };

    if (exitCount === 0) {
      startEnter();
    } else {
      prevComponents.forEach((comp, idx) => {
        const el = containerRefs.current.get(prevPage)?.get(idx);
        if (el && comp.exitAnimation) {
          AnimationEngine.exit(el, comp.exitAnimation, {
            duration: duration,
            removeAfter: false,
            onComplete: () => {
              if (el) el.style.display = 'none';
              exitCompleted++;
              if (exitCompleted === exitCount) startEnter();
            }
          });
        } else if (el) {
          el.style.display = 'none';
          exitCompleted++;
          if (exitCompleted === exitCount) startEnter();
        }
      });
    }
  }, [currentPage, pages, duration]);

  const currentConfig = pages[displayedPage];
  if (!currentConfig) return null;

  return (
    <>
      {Object.entries(pages).map(([pageName, pageConfig]) => (
        <div key={pageName} style={{ display: displayedPage === pageName ? 'block' : 'none' }}>
          {pageConfig.components.map((comp, idx) => {
            const Component = comp.component;
            const finalProps = typeof comp.props === 'function' ? comp.props(params) : comp.props || {};
            return (
              <div key={`${pageName}-${idx}`} ref={getRef(pageName, idx)} style={{ display: 'block' }}>
                <Component {...finalProps} />
              </div>
            );
          })}
        </div>
      ))}
    </>
  );
};

export const StackFlow: React.FC<StackFlowProps> = ({ initialPage, pages, duration = 400, onPageChange }) => {
  return (
    <StackFlowProvider initialPage={initialPage} onPageChange={onPageChange}>
      <StackFlowInner pages={pages} duration={duration} />
    </StackFlowProvider>
  );
};