// src/components/StackFlow.tsx
import { useRef, useEffect as useEffect2, useState as useState2 } from "react";

// src/core/StackFlowContext.tsx
import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { AnimationEngine } from "animation-trigger";
import { jsx } from "react/jsx-runtime";
var StackFlowContext = createContext(null);
var useStackFlow = () => {
  const context = useContext(StackFlowContext);
  if (!context) throw new Error("useStackFlow must be used within StackFlow");
  return context;
};
var StackFlowProvider = ({ children, initialPage, enableDeepLinking = false, onPageChange }) => {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [params, setParams] = useState({});
  const [direction, setDirection] = useState("forward");
  const [stack, setStack] = useState([initialPage]);
  const getShareableLink = useCallback((pageName, pageParams) => {
    const url = new URL(window.location.href);
    Array.from(url.searchParams.keys()).forEach((key) => {
      if (key !== "page") url.searchParams.delete(key);
    });
    url.searchParams.set("page", pageName);
    if (pageParams) {
      Object.entries(pageParams).forEach(([key, value]) => {
        url.searchParams.set(key, String(value));
      });
    }
    return url.toString();
  }, []);
  useEffect(() => {
    if (enableDeepLinking) {
      const url = new URL(window.location.href);
      const targetPage = url.searchParams.get("page");
      const targetParams = {};
      if (targetPage) {
        Array.from(url.searchParams.entries()).forEach(([key, value]) => {
          if (key !== "page") {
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
  useEffect(() => {
    if (enableDeepLinking && currentPage !== initialPage) {
      const url = new URL(window.location.href);
      url.searchParams.set("page", currentPage);
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.set(key, String(value));
      });
      window.history.pushState({}, "", url.toString());
    }
  }, [currentPage, params, enableDeepLinking, initialPage]);
  useEffect(() => {
    if (!enableDeepLinking) return;
    const handlePopState = () => {
      const url = new URL(window.location.href);
      const targetPage = url.searchParams.get("page");
      const targetParams = {};
      if (targetPage) {
        Array.from(url.searchParams.entries()).forEach(([key, value]) => {
          if (key !== "page") {
            targetParams[key] = isNaN(Number(value)) ? value : Number(value);
          }
        });
        setDirection("back");
        setCurrentPage(targetPage);
        setParams(targetParams);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [enableDeepLinking]);
  React.useEffect(() => {
    AnimationEngine.init();
  }, []);
  const goTo = useCallback((pageName, newParams) => {
    setDirection("forward");
    setParams(newParams || {});
    setCurrentPage(pageName);
    setStack((prev) => [...prev, pageName]);
    onPageChange?.(pageName);
  }, [onPageChange]);
  const goBack = useCallback(() => {
    if (stack.length <= 1) return;
    setDirection("back");
    const newStack = [...stack];
    newStack.pop();
    const prevPage = newStack[newStack.length - 1];
    setStack(newStack);
    setCurrentPage(prevPage);
    setParams({});
    onPageChange?.(prevPage);
  }, [stack, onPageChange]);
  return /* @__PURE__ */ jsx(
    StackFlowContext.Provider,
    {
      value: {
        currentPage,
        goTo,
        goBack,
        canGoBack: stack.length > 1,
        direction,
        params,
        getShareableLink
      },
      children
    }
  );
};

// src/components/StackFlow.tsx
import { AnimationEngine as AnimationEngine2 } from "animation-trigger";
import { Fragment, jsx as jsx2 } from "react/jsx-runtime";
var StackFlowInner = ({ pages, duration }) => {
  const { currentPage, params } = useStackFlow();
  const [displayedPage, setDisplayedPage] = useState2(currentPage);
  const prevPageRef = useRef(currentPage);
  const containerRefs = useRef(/* @__PURE__ */ new Map());
  const isAnimating = useRef(false);
  const getRef = (pageName, idx) => (el) => {
    if (!el) return;
    if (!containerRefs.current.has(pageName)) {
      containerRefs.current.set(pageName, /* @__PURE__ */ new Map());
    }
    const pageMap = containerRefs.current.get(pageName);
    if (!pageMap.has(idx)) {
      pageMap.set(idx, el);
    }
  };
  useEffect2(() => {
    if (prevPageRef.current === currentPage) return;
    if (isAnimating.current) return;
    isAnimating.current = true;
    const prevPage = prevPageRef.current;
    const newPage = currentPage;
    const prevComponents = pages[prevPage]?.components || [];
    const newComponents = pages[newPage]?.components || [];
    newComponents.forEach((_, idx) => {
      const el = containerRefs.current.get(newPage)?.get(idx);
      if (el) el.style.display = "none";
    });
    let exitCompleted = 0;
    const exitCount = prevComponents.filter((c) => c.exitAnimation).length;
    const startEnter = () => {
      setDisplayedPage(newPage);
      setTimeout(() => {
        let enterCompleted = 0;
        const enterCount = newComponents.filter((c) => c.enterAnimation).length;
        if (enterCount === 0) {
          isAnimating.current = false;
          prevPageRef.current = newPage;
          return;
        }
        newComponents.forEach((comp, idx) => {
          const el = containerRefs.current.get(newPage)?.get(idx);
          if (el && comp.enterAnimation) {
            el.style.display = "block";
            AnimationEngine2.enter(el, comp.enterAnimation, {
              duration,
              onComplete: () => {
                enterCompleted++;
                if (enterCompleted === enterCount) {
                  isAnimating.current = false;
                  prevPageRef.current = newPage;
                }
              }
            });
          } else if (el) {
            el.style.display = "block";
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
          AnimationEngine2.exit(el, comp.exitAnimation, {
            duration,
            removeAfter: false,
            onComplete: () => {
              if (el) el.style.display = "none";
              exitCompleted++;
              if (exitCompleted === exitCount) startEnter();
            }
          });
        } else if (el) {
          el.style.display = "none";
          exitCompleted++;
          if (exitCompleted === exitCount) startEnter();
        }
      });
    }
  }, [currentPage, pages, duration]);
  const currentConfig = pages[displayedPage];
  if (!currentConfig) return null;
  return /* @__PURE__ */ jsx2(Fragment, { children: Object.entries(pages).map(([pageName, pageConfig]) => /* @__PURE__ */ jsx2("div", { style: { display: displayedPage === pageName ? "block" : "none" }, children: pageConfig.components.map((comp, idx) => {
    const Component = comp.component;
    const finalProps = typeof comp.props === "function" ? comp.props(params) : comp.props || {};
    return /* @__PURE__ */ jsx2("div", { ref: getRef(pageName, idx), style: { display: "block" }, children: /* @__PURE__ */ jsx2(Component, { ...finalProps }) }, `${pageName}-${idx}`);
  }) }, pageName)) });
};
var StackFlow = ({ initialPage, pages, duration = 400, onPageChange }) => {
  return /* @__PURE__ */ jsx2(StackFlowProvider, { initialPage, onPageChange, children: /* @__PURE__ */ jsx2(StackFlowInner, { pages, duration }) });
};

// src/components/Page.tsx
import { Fragment as Fragment2, jsx as jsx3 } from "react/jsx-runtime";
var Page = ({ children }) => {
  return /* @__PURE__ */ jsx3(Fragment2, { children });
};
Page.displayName = "Page";

// src/hooks/useFlow.ts
var useFlow = () => {
  const { goTo, goBack, canGoBack, currentPage, params } = useStackFlow();
  return { goTo, goBack, canGoBack, currentPage, params };
};

// src/components/Link.tsx
import { jsx as jsx4 } from "react/jsx-runtime";
var Link = ({ to, children, params, className, onClick }) => {
  const { goTo } = useFlow();
  const handleClick = (e) => {
    e.preventDefault();
    onClick?.();
    goTo(to, params);
  };
  return /* @__PURE__ */ jsx4("a", { href: "#", onClick: handleClick, className, children });
};
export {
  Link,
  Page,
  StackFlow,
  useFlow
};
//# sourceMappingURL=index.mjs.map