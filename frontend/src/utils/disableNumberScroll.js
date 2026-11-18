// Prevents mouse-wheel / trackpad scrolling from changing the value of a
// focused <input type="number"> anywhere in the app. Values can only be
// changed by typing.
export default function disableNumberScroll() {
  document.addEventListener(
    "wheel",
    (e) => {
      const el = document.activeElement;
      if (el && el.tagName === "INPUT" && el.type === "number" && el === e.target) {
        el.blur(); // un-focus so the wheel scrolls the page instead of the value
      }
    },
    { passive: true }
  );

  // Also block ArrowUp / ArrowDown keys from stepping the value
  document.addEventListener("keydown", (e) => {
    const el = e.target;
    if (
      el &&
      el.tagName === "INPUT" &&
      el.type === "number" &&
      (e.key === "ArrowUp" || e.key === "ArrowDown")
    ) {
      e.preventDefault();
    }
  });
}
