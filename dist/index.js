var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  Link: () => Link,
  Page: () => Page,
  StackFlow: () => StackFlow,
  useFlow: () => useFlow
});
module.exports = __toCommonJS(index_exports);

// src/components/StackFlow.tsx
var import_react2 = require("react");

// src/core/StackFlowContext.tsx
var import_react = __toESM(require("react"));
var import_animation_trigger = require("animation-trigger");
var import_jsx_runtime = require("react/jsx-runtime");
var StackFlowContext = (0, import_react.createContext)(null);
var useStackFlow = () => {
  const context = (0, import_react.useContext)(StackFlowContext);
  if (!context) throw new Error("useStackFlow must be used within StackFlow");
  return context;
};
var StackFlowProvider = ({ children, initialPage, enableDeepLinking = false, onPageChange }) => {
  const [currentPage, setCurrentPage] = (0, import_react.useState)(initialPage);
  const [params, setParams] = (0, import_react.useState)({});
  const [direction, setDirection] = (0, import_react.useState)("forward");
  const [stack, setStack] = (0, import_react.useState)([initialPage]);
  const getShareableLink = (0, import_react.useCallback)((pageName, pageParams) => {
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
  (0, import_react.useEffect)(() => {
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
  (0, import_react.useEffect)(() => {
    if (enableDeepLinking && currentPage !== initialPage) {
      const url = new URL(window.location.href);
      url.searchParams.set("page", currentPage);
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.set(key, String(value));
      });
      window.history.pushState({}, "", url.toString());
    }
  }, [currentPage, params, enableDeepLinking, initialPage]);
  (0, import_react.useEffect)(() => {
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
  import_react.default.useEffect(() => {
    import_animation_trigger.AnimationEngine.init();
  }, []);
  const goTo = (0, import_react.useCallback)((pageName, newParams) => {
    setDirection("forward");
    setParams(newParams || {});
    setCurrentPage(pageName);
    setStack((prev) => [...prev, pageName]);
    onPageChange?.(pageName);
  }, [onPageChange]);
  const goBack = (0, import_react.useCallback)(() => {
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
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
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
var import_animation_trigger2 = require("animation-trigger");
var import_jsx_runtime2 = require("react/jsx-runtime");
var StackFlowInner = ({ pages, duration }) => {
  const { currentPage, params } = useStackFlow();
  const [displayedPage, setDisplayedPage] = (0, import_react2.useState)(currentPage);
  const prevPageRef = (0, import_react2.useRef)(currentPage);
  const containerRefs = (0, import_react2.useRef)(/* @__PURE__ */ new Map());
  const isAnimating = (0, import_react2.useRef)(false);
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
  (0, import_react2.useEffect)(() => {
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
            import_animation_trigger2.AnimationEngine.enter(el, comp.enterAnimation, {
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
          import_animation_trigger2.AnimationEngine.exit(el, comp.exitAnimation, {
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
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_jsx_runtime2.Fragment, { children: Object.entries(pages).map(([pageName, pageConfig]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { display: displayedPage === pageName ? "block" : "none" }, children: pageConfig.components.map((comp, idx) => {
    const Component = comp.component;
    const finalProps = typeof comp.props === "function" ? comp.props(params) : comp.props || {};
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { ref: getRef(pageName, idx), style: { display: "block" }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Component, { ...finalProps }) }, `${pageName}-${idx}`);
  }) }, pageName)) });
};
var StackFlow = ({ initialPage, pages, duration = 400, onPageChange }) => {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(StackFlowProvider, { initialPage, onPageChange, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(StackFlowInner, { pages, duration }) });
};

// src/components/Page.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
var Page = ({ children }) => {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_jsx_runtime3.Fragment, { children });
};
Page.displayName = "Page";

// src/hooks/useFlow.ts
var useFlow = () => {
  const { goTo, goBack, canGoBack, currentPage, params } = useStackFlow();
  return { goTo, goBack, canGoBack, currentPage, params };
};

// src/components/Link.tsx
var import_jsx_runtime4 = require("react/jsx-runtime");
var Link = ({ to, children, params, className, onClick }) => {
  const { goTo } = useFlow();
  const handleClick = (e) => {
    e.preventDefault();
    onClick?.();
    goTo(to, params);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: "#", onClick: handleClick, className, children });
};
//# sourceMappingURL=index.js.map