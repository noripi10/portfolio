import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTheme } from 'expo-router/react-navigation';

import { AnimatedText } from '@/components/AnimatedText';
import { Footer } from '@/components/Footer';
import { MainVisual } from '@/components/MainVisual';
import { NativeText } from '@/components/Text';
import { useWidth } from '@/hooks/useWidth';

export default function IndexPage() {
  const theme = useTheme();
  const { isXS } = useWidth();
  const [heroWidth, setHeroWidth] = useState(0);
  const stacked = isXS || heroWidth < 620;
  const inset = Math.max(20, Math.min(52, heroWidth * 0.048));
  const nameSize = stacked ? Math.max(46, Math.min(76, heroWidth * 0.15)) : Math.min(100, heroWidth * 0.091);

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.frame} onLayout={(event) => setHeroWidth(event.nativeEvent.layout.width)}>
        <View style={{ flexDirection: stacked ? 'column' : 'row', padding: inset, gap: stacked ? 24 : inset * 0.75 }}>
          <View style={[styles.intro, !stacked && styles.column, { rowGap: stacked ? 22 : inset }]}>
            <View style={[styles.meta, { borderTopColor: theme.colors.border }]}>
              <NativeText style={styles.detail}>Frontend Developer</NativeText>
              <NativeText aria-hidden style={styles.detail}>
                ·
              </NativeText>
              <NativeText style={[styles.detail, { color: theme.dark ? '#88c9d2' : '#176879' }]}>
                Gifu, Japan
              </NativeText>
            </View>

            <AnimatedText fontSize={nameSize}>{'Hironori\nSugiyama'}</AnimatedText>
            <View style={styles.bio}>
              <NativeText style={styles.bodyText}>I work mostly with React, Go, and .NET.</NativeText>
              <NativeText style={styles.bodyText}>
                On the side, I build small apps that make everyday tasks a little easier.
              </NativeText>
            </View>
          </View>

          <MainVisual stacked={stacked} />
        </View>
      </View>

      <Footer />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1 },
  frame: { flexGrow: 1, justifyContent: 'center', alignSelf: 'center', width: '100%', maxWidth: 1120 },
  intro: { minWidth: 0, justifyContent: 'space-between' },
  column: { flex: 1 },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: 8,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  detail: { fontSize: 14, lineHeight: 20 },
  bio: { maxWidth: 390, rowGap: 5 },
  bodyText: { fontSize: 17, lineHeight: 26 },
});
