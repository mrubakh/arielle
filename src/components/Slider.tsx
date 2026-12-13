import { useRef, useState } from 'react';
import { PanResponder, Platform, View } from 'react-native';

import { colors } from '../theme';

type Props = {
  value: number;
  /** Called continuously while dragging. */
  onChange: (v: number) => void;
  /** Called once when the finger lifts. */
  onDone?: (v: number) => void;
  label: string;
};

/** On the web, stop the page from scrolling or selecting text while a finger drags the slider. */
const WEB_TOUCH: any = Platform.OS === 'web' ? { touchAction: 'none', cursor: 'pointer', userSelect: 'none' } : null;

/** A simple 0-to-1 slider, built from plain views so it works the same on phone and web. */
export function Slider({ value, onChange, onDone, label }: Props) {
  const [width, setWidth] = useState(0);
  const [local, setLocal] = useState<number | null>(null);
  const ref = useRef({ width: 0, left: 0, last: value, onChange, onDone });
  ref.current.onChange = onChange;
  ref.current.onDone = onDone;
  const view = useRef<any>(null);

  const at = (pageX: number) => {
    const r = ref.current;
    const v = r.width > 0 ? Math.min(1, Math.max(0, (pageX - r.left) / r.width)) : r.last;
    r.last = v;
    setLocal(v);
    r.onChange(v);
  };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        view.current?.measure((_x: number, _y: number, w: number, _h: number, px: number) => {
          ref.current.width = w;
          ref.current.left = px;
          at(e.nativeEvent.pageX);
        });
      },
      onPanResponderMove: (e) => at(e.nativeEvent.pageX),
      onPanResponderRelease: () => {
        ref.current.onDone?.(ref.current.last);
        setLocal(null);
      },
    }),
  ).current;

  const v = local ?? value;
  const step = (d: number) => {
    const n = Math.min(1, Math.max(0, v + d));
    onChange(n);
    onDone?.(n);
  };

  return (
    <View
      ref={view}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[{ height: 44, justifyContent: 'center' }, WEB_TOUCH]}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(v * 100) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => step(e.nativeEvent.actionName === 'increment' ? 0.1 : -0.1)}
      {...pan.panHandlers}
    >
      <View pointerEvents="none" style={{ height: 6, borderRadius: 3, backgroundColor: colors.line }} />
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, height: 6, borderRadius: 3, width: width * v, backgroundColor: colors.accent }} />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: Math.max(0, width * v - 13),
          width: 26,
          height: 26,
          borderRadius: 13,
          backgroundColor: colors.text,
          borderWidth: 3,
          borderColor: colors.accent,
        }}
      />
    </View>
  );
}
