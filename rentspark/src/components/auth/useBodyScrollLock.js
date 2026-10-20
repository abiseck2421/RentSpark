import { useEffect } from "react";

// Locks background scrolling while a modal (`active`) is open.
// 1. The window: pinned with the fixed-body technique so it can't scroll.
//    The body is offset by the current scroll position, and the page
//    scrollbar is left visible so nothing shifts sideways.
// 2. Inner scroll containers (e.g. <main> on /rentals at md+, where the
//    window itself does not scroll): the window lock does not reach these,
//    so each one is frozen and its scroll offset is captured and restored.
export default function useBodyScrollLock(active) {
  useEffect(() => {
    if (!active) return;

    const { body, documentElement } = document;
    const scrollY = window.scrollY;
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth;

    const previousBody = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      width: body.style.width,
    };
    const previousHtmlOverflowY = documentElement.style.overflowY;

    const scrollers = Array.from(document.querySelectorAll("main"))
      .filter((el) => el.scrollHeight > el.clientHeight + 1)
      .map((el) => ({
        el,
        scrollTop: el.scrollTop,
        scrollLeft: el.scrollLeft,
        overflowX: el.style.overflowX,
        overflowY: el.style.overflowY,
        scrollbarGutter: el.style.scrollbarGutter,
      }));

    // A real (space-taking) page scrollbar would vanish when the body is
    // pinned, so keep it rendered to hold the page width steady. Overlay
    // scrollbars take no space, so there is nothing to preserve for them.
    if (scrollbarWidth > 0) documentElement.style.overflowY = "scroll";

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.width = "100%";

    scrollers.forEach(({ el }) => {
      el.style.overflowX = "hidden";
      el.style.overflowY = "hidden";
      // Reserve the space the now-hidden scrollbar gave up so the inner
      // content cannot shift.
      el.style.scrollbarGutter = "stable";
    });

    return () => {
      body.style.position = previousBody.position;
      body.style.top = previousBody.top;
      body.style.left = previousBody.left;
      body.style.width = previousBody.width;
      documentElement.style.overflowY = previousHtmlOverflowY;

      scrollers.forEach(({ el, scrollTop, scrollLeft, overflowX, overflowY, scrollbarGutter }) => {
        el.style.overflowX = overflowX;
        el.style.overflowY = overflowY;
        el.style.scrollbarGutter = scrollbarGutter;
        el.scrollTop = scrollTop;
        el.scrollLeft = scrollLeft;
      });

      window.scrollTo(0, scrollY);
    };
  }, [active]);
}
