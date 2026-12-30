import { useWindowDimensions } from 'react-native';

import { useHydrated } from './useHydrated';

export const useWidth = () => {
  const dimensions = useWindowDimensions();
  const width = useHydrated() ? dimensions.width : 0;

  const isXS = width <= 640;
  const isMD = !isXS;
  const isLG = width >= 1024;

  return { width, isXS, isMD, isLG };
};
