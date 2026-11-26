import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform } from 'react-native';

import { NativeText } from './Text';

const characters = 'abcdefghijklmnopqrstuvwxyz0123456789';
const randomChar = () => characters[Math.floor(Math.random() * characters.length)];

export const AnimatedText = ({ children, fontSize }: { children: string; fontSize: number }) => {
  const [reducedMotion, setReducedMotion] = useState(true);
  const [text, setText] = useState(children);
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion);
  }, []);

  useEffect(() => {
    if (reducedMotion || !children) return;

    let revealed = -1;
    const listener = opacity.addListener(({ value }) => {
      const count = Math.min(children.length, Math.floor(value * children.length));
      if (count === revealed) return;
      revealed = count;
      const remaining = children.slice(count).replace(/\S/g, randomChar);
      setText(children.slice(0, count) + remaining);
    });

    opacity.setValue(0);
    scale.setValue(0.7);
    const timing = {
      delay: 100,
      duration: 200 * children.length,
      easing: Easing.inOut(Easing.exp),
      useNativeDriver: Platform.OS !== 'web',
    };
    const animation = Animated.parallel([
      Animated.timing(opacity, { ...timing, toValue: 1.1 }),
      Animated.timing(scale, { ...timing, toValue: 1 }),
    ]);
    animation.start();
    return () => {
      opacity.removeListener(listener);
      animation.stop();
    };
  }, [children, opacity, scale, reducedMotion]);

  return (
    <Animated.View style={reducedMotion ? undefined : { opacity, transform: [{ scale }] }}>
      <NativeText
        role='heading'
        accessibilityLabel={children.replace(/\s+/g, ' ')}
        style={{
          fontFamily: 'Inter_700Bold',
          fontSize,
          lineHeight: Math.round(fontSize),
          letterSpacing: -fontSize * 0.065,
        }}
      >
        {reducedMotion ? children : text}
      </NativeText>
    </Animated.View>
  );
};
