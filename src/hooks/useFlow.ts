import { useStackFlow } from '../core/StackFlowContext';

export const useFlow = () => {
  const { goTo, goBack, canGoBack, currentPage, params } = useStackFlow();
  return { goTo, goBack, canGoBack, currentPage, params };
};