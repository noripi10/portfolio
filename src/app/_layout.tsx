import '@/style/global.css';

import { useEffect } from 'react';
import { Platform } from 'react-native';

import { Inter_400Regular, Inter_700Bold, useFonts } from '@expo-google-fonts/inter';
import { ThemeProvider } from 'expo-router/react-navigation';
import { Slot, usePathname } from 'expo-router';
import Head from 'expo-router/head';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { CustomThemeProvider, useCustomTheme } from '@/components/context/CustomThemeProvider';
import { pageview } from '@/libs/ga';

export const unstable_settings = {
  initialRouteName: '(root)',
};

function CustomThemeLayout() {
  const { theme } = useCustomTheme();

  return (
    <SafeAreaProvider>
      <Head>
        <title>H.S</title>
      </Head>

      <StatusBar style='light' />

      <ThemeProvider value={theme}>
        <Slot />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default function RootLayout() {
  const [fontLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_700Bold,
  });

  const pathname = usePathname();
  // const params = useGlobalSearchParams();

  // Googl Analytics
  useEffect(() => {
    pageview(pathname);
  }, [pathname]);

  // Web は静的書き出しの時点でフォントが読み込まれていないため待たない。
  // 待つと全ページの HTML が空になり、JS を実行しないクローラーに本文が見えなくなる
  if (Platform.OS !== 'web' && !fontLoaded && !fontError) {
    return null;
  }

  return (
    <CustomThemeProvider>
      <CustomThemeLayout />
    </CustomThemeProvider>
  );
}
