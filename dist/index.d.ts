import React, { ReactNode, ComponentType } from 'react';

interface ComponentConfig {
    component: ComponentType<any>;
    exitAnimation?: string;
    enterAnimation?: string;
    props?: Record<string, any> | ((params: Record<string, any>) => Record<string, any>);
}
interface PageConfig {
    components: ComponentConfig[];
}
interface StackFlowProps {
    initialPage: string;
    pages: Record<string, PageConfig>;
    duration?: number;
    onPageChange?: (pageName: string) => void;
    deepLink?: {
        enabled: boolean;
        paramName?: string;
        targetPage?: string;
        getItem?: (id: string | number) => any;
    };
}
interface PageProps {
    name: string;
    children: ReactNode;
    exitAnimation?: string;
    enterAnimation?: string;
}

declare const StackFlow: React.FC<StackFlowProps>;

declare const Page: React.FC<PageProps>;

interface LinkProps {
    to: string;
    children: React.ReactNode;
    params?: Record<string, any>;
    className?: string;
    onClick?: () => void;
}
declare const Link: React.FC<LinkProps>;

declare const useFlow: () => {
    goTo: (pageName: string, params?: Record<string, any>) => void;
    goBack: () => void;
    canGoBack: boolean;
    currentPage: string;
    params: Record<string, any>;
};

export { Link, Page, type PageProps, StackFlow, type StackFlowProps, useFlow };
