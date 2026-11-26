import { Platform, StyleSheet, View } from 'react-native';

import { useTheme } from 'expo-router/react-navigation';
import { Link } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useWidth } from '@/hooks/useWidth';
import { NavLinks } from './NavLinks';
import { NativeText } from './Text';

export const MobileHeader = () => {
  const { top } = useSafeAreaInsets();
  const { width, isXS } = useWidth();
  const theme = useTheme();
  const backgroundColor = theme.dark ? 'rgba(0,0,0,0.8)' : 'rgba(224,224,224,0.9)';

  if (!isXS) {
    return null;
  }

  return (
    <View style={[styles.header, { backgroundColor, paddingTop: top, height: 60 + top }]}>
      <View style={styles.title}>
        <Link href='/'>
          <NativeText style={[styles.titleText, { color: theme.colors.text }]}>H.S.</NativeText>
        </Link>
      </View>

      <View style={styles.rowHeaderLinks}>
        {/* 3項目の文字まで並べると狭い画面で切れるので、そのときはアイコンだけにする */}
        <NavLinks dispText={Platform.OS === 'web' && width >= 440} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    position: 'sticky',
    top: 0,
    left: 0,
    right: 0,
    height: 60,
    alignItems: 'center',
    paddingHorizontal: 16,
    zIndex: 100,
  },
  title: {
    flexGrow: 1,
  },
  titleText: {
    fontSize: 24,
    fontFamily: 'Inter_700Bold',
  },
  rowHeaderLinks: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
  },
});
