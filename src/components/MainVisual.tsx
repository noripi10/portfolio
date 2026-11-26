import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { Image } from 'expo-image';

export const MainVisual = ({ stacked }: { stacked: boolean }) => {
  const frame = useRef<View>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const element = frame.current;
    if (reducedMotion || typeof HTMLElement === 'undefined' || !(element instanceof HTMLElement)) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let bounds: DOMRect | undefined;
    const enter = () => {
      bounds = element.getBoundingClientRect();
      element.style.transition = 'transform 100ms ease-out';
    };
    const move = (event: MouseEvent) => {
      bounds ??= element.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      element.style.transform = `perspective(500px) rotateX(${y * 20}deg) rotateY(${-x * 20}deg) scale(1.05)`;
    };
    const reset = () => {
      element.style.transition = 'transform 200ms ease-out';
      element.style.transform = '';
    };
    element.addEventListener('mouseenter', enter);
    element.addEventListener('mousemove', move);
    element.addEventListener('mouseleave', reset);
    return () => {
      element.removeEventListener('mouseenter', enter);
      element.removeEventListener('mousemove', move);
      element.removeEventListener('mouseleave', reset);
      element.style.transform = '';
      element.style.transition = '';
    };
  }, [reducedMotion]);

  const avatarSize = stacked ? 48 : 64;
  return (
    <View ref={frame} style={[styles.frame, stacked ? styles.landscape : styles.column]}>
      <Image
        style={StyleSheet.absoluteFill}
        source={require('@assets/me.webp')}
        accessibilityLabel='Looking out over the ocean from a balcony'
        contentFit='cover'
        contentPosition={{ left: '78%', top: '50%' }}
        priority='high'
        transition={reducedMotion ? 0 : 1000}
      />
      <Image
        style={[styles.avatar, { width: avatarSize, height: avatarSize }]}
        source={require('@assets/avatar.png')}
        accessibilityLabel="Hironori Sugiyama's avatar"
        contentFit='contain'
        transition={reducedMotion ? 0 : 1000}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  frame: { position: 'relative', overflow: 'hidden', borderRadius: 4 },
  column: { flex: 0.94 },
  landscape: { width: '100%', aspectRatio: 1.85 },
  avatar: {
    position: 'absolute',
    top: 12,
    left: 12,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.9)',
  },
});
