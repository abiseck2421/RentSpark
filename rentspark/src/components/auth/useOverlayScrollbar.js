import { useState, useEffect, useCallback, useRef } from "react";

// The overlay scrollbar track is shortened to this fraction of the scroll
// area so it sits centered with equal gaps above and below it.
const OVERLAY_TRACK_RATIO = 0.7;

// Drives the short, vertically centered overlay scrollbar used by the auth
// modal's profile step. The native container (returned as `scrollRef`) does
// the actual scrolling; this hook maps its scroll position/size onto the
// overlay thumb. Pass `active` while the profile step is visible: the thumb
// geometry is recomputed once when the step mounts.
export default function useOverlayScrollbar(active) {
  const scrollRef = useRef(null);
  const [overlayThumb, setOverlayThumb] = useState({
    top: 0,
    height: 0,
    trackHeight: 0,
    visible: false,
  });

  // Maps the scroll container's scroll position/size onto the short,
  // centered overlay scrollbar. The native container does the actual scrolling.
  const updateOverlayThumb = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    const canScroll = scrollHeight - clientHeight > 1;
    if (!canScroll) {
      setOverlayThumb((prev) =>
        prev.visible
          ? { top: 0, height: 0, trackHeight: 0, visible: false }
          : prev
      );
      return;
    }
    const trackHeight = Math.round(clientHeight * OVERLAY_TRACK_RATIO);
    const height = Math.max(
      24,
      Math.round(trackHeight * (clientHeight / scrollHeight))
    );
    const maxScroll = scrollHeight - clientHeight;
    const top =
      maxScroll > 0
        ? Math.round((trackHeight - height) * (scrollTop / maxScroll))
        : 0;
    setOverlayThumb({ top, height, trackHeight, visible: true });
  }, []);

  // Recompute the overlay when the profile step mounts.
  useEffect(() => {
    if (!active) return;
    const id = requestAnimationFrame(updateOverlayThumb);
    return () => cancelAnimationFrame(id);
  }, [active, updateOverlayThumb]);

  // Up/down arrow buttons on the overlay nudge the native scroll container.
  const scrollByArrow = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({
      top: direction * Math.round(el.clientHeight * 0.5),
      behavior: "smooth",
    });
  };

  return { scrollRef, overlayThumb, updateOverlayThumb, scrollByArrow };
}
