import { useMemo, useRef, useState } from "react";
import { Animated, Image, PanResponder, StyleSheet, View, type NativeTouchEvent } from "react-native";

interface Props {
  uri: string; // Shown while the image is not zoomed
  hiResUri: string; // Sharper version that loads on top once the user zooms in
  width: number;
  height: number;
  onLockSwipe?: (locked: boolean) => void; // True while zoomed or pinching, so the parent list stops swiping
}

const MAX_SCALE = 5;
const DOUBLE_TAP_SCALE = 2.5;
const DOUBLE_TAP_MS = 300;
const TAP_SLOP = 10; // Finger movement (in px) that still counts as a tap

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// Image you can pinch to zoom, drag around when zoomed, and double-tap to zoom in or out.
// Built with React Native's own gesture system, so it needs no extra packages.
const ZoomableImage = ({ uri, hiResUri, width, height, onLockSwipe }: Props) => {
  const scale = useRef(new Animated.Value(1)).current;
  const tx = useRef(new Animated.Value(0)).current;
  const ty = useRef(new Animated.Value(0)).current;
  const [hiRes, setHiRes] = useState(false);

  const lockCallback = useRef(onLockSwipe);
  lockCallback.current = onLockSwipe; // Always call the latest version

  // Where the image is right now, plus the details of the gesture in progress
  const st = useRef({
    scale: 1, x: 0, y: 0, zoomed: false, locked: false,
    pinching: false, multi: false, moved: false, count: 0,
    dist0: 0, scale0: 1, ux: 0, uy: 0,
    lastX: 0, lastY: 0, startX: 0, startY: 0, lastTap: 0,
  }).current;

  const panResponder = useMemo(() => {
    // Tell the parent list to stop swiping while zoomed or while two fingers are down
    const updateLock = () => {
      const locked = st.zoomed || st.pinching || st.count >= 2;
      if (locked !== st.locked) {
        st.locked = locked;
        lockCallback.current?.(locked);
      }
    };

    // Moves and zooms the image. Positions are measured from the middle of the screen.
    const apply = (s: number, x: number, y: number, animate = false) => {
      const maxX = (width * s - width) / 2; // Keeps the image from sliding out of view
      const maxY = (height * s - height) / 2;
      st.scale = s;
      st.x = clamp(x, -maxX, maxX);
      st.y = clamp(y, -maxY, maxY);

      if (animate) {
        Animated.parallel([
          Animated.timing(scale, { toValue: s, duration: 200, useNativeDriver: false }),
          Animated.timing(tx, { toValue: st.x, duration: 200, useNativeDriver: false }),
          Animated.timing(ty, { toValue: st.y, duration: 200, useNativeDriver: false }),
        ]).start();
      } else {
        scale.setValue(s);
        tx.setValue(st.x);
        ty.setValue(st.y);
      }

      const zoomed = s > 1.01;
      if (zoomed !== st.zoomed) {
        st.zoomed = zoomed;
        if (zoomed) setHiRes(true);
      }
      updateLock();
    };

    // Centre point and finger distance of the current touches
    const read = (touches: readonly NativeTouchEvent[]) => {
      const a = touches[0];
      const b = touches[1];
      if (b) {
        return {
          x: (a.pageX + b.pageX) / 2 - width / 2,
          y: (a.pageY + b.pageY) / 2 - height / 2,
          dist: Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY),
        };
      }
      return { x: a.pageX - width / 2, y: a.pageY - height / 2, dist: 0 };
    };

    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      // Only block the list from scrolling when zoomed. Blocking always (the default)
      // is what stopped swiping between images on Android.
      onShouldBlockNativeResponder: () => st.zoomed,
      // Hand the touch to the list (for swiping to the next image) only when not zoomed
      onPanResponderTerminationRequest: () => !st.zoomed && !st.pinching,

      onPanResponderGrant: (e) => {
        const p = read(e.nativeEvent.touches);
        st.count = e.nativeEvent.touches.length;
        st.multi = st.count >= 2;
        st.pinching = false;
        st.moved = false;
        st.lastX = st.startX = p.x;
        st.lastY = st.startY = p.y;
        updateLock();
      },

      onPanResponderMove: (e) => {
        const touches = e.nativeEvent.touches;
        if (touches.length === 0) return;
        const p = read(touches);

        // A finger was added or lifted: start measuring again from here
        if (touches.length !== st.count) {
          st.count = touches.length;
          st.multi = st.multi || touches.length >= 2;
          st.pinching = false;
          st.lastX = p.x;
          st.lastY = p.y;
          updateLock();
          return;
        }

        // Two fingers: pinch to zoom, keeping the point under the fingers in place
        if (touches.length >= 2) {
          st.moved = true;
          if (!st.pinching) {
            st.pinching = true;
            st.dist0 = Math.max(p.dist, 1);
            st.scale0 = st.scale;
            st.ux = (p.x - st.x) / st.scale;
            st.uy = (p.y - st.y) / st.scale;
            updateLock();
          }
          const s = clamp((st.scale0 * p.dist) / st.dist0, 1, MAX_SCALE);
          apply(s, p.x - s * st.ux, p.y - s * st.uy);
          return;
        }

        // One finger: drag the image, but only while it is zoomed
        if (Math.hypot(p.x - st.startX, p.y - st.startY) > TAP_SLOP) st.moved = true;
        if (st.scale > 1) apply(st.scale, st.x + (p.x - st.lastX), st.y + (p.y - st.lastY));
        st.lastX = p.x;
        st.lastY = p.y;
      },

      onPanResponderRelease: () => {
        st.pinching = false;
        st.count = 0;
        if (st.scale < 1.05) apply(1, 0, 0); // Pinched out almost to the start: snap back
        updateLock();

        // Two quick taps: zoom in on the spot, or back out
        if (!st.moved && !st.multi) {
          const now = Date.now();
          if (now - st.lastTap < DOUBLE_TAP_MS) {
            st.lastTap = 0;
            if (st.scale > 1) {
              apply(1, 0, 0, true);
            } else {
              const s = DOUBLE_TAP_SCALE;
              apply(s, st.startX * (1 - s), st.startY * (1 - s), true);
            }
          } else {
            st.lastTap = now;
          }
        }
      },

      onPanResponderTerminate: () => {
        st.pinching = false;
        st.count = 0;
        updateLock();
      },
    });
  }, [width, height, scale, tx, ty, st]);

  return (
    <View style={{ width, height }} {...panResponder.panHandlers}>
      <Animated.View
        style={{ width, height, transform: [{ translateX: tx }, { translateY: ty }, { scale }] }}
      >
        <Image source={{ uri }} style={{ width, height }} resizeMode="contain" />
        {hiRes && <Image source={{ uri: hiResUri }} style={StyleSheet.absoluteFill} resizeMode="contain" />}
      </Animated.View>
    </View>
  );
};

export default ZoomableImage;