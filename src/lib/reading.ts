export function readingProgress(
  scrollTop: number,
  contentTop: number,
  contentHeight: number,
  viewportHeight: number,
): number {
  if (
    ![scrollTop, contentTop, contentHeight, viewportHeight].every(
      Number.isFinite,
    ) ||
    contentHeight <= 0 ||
    viewportHeight <= 0
  )
    return 0;
  if (contentHeight <= viewportHeight) {
    return scrollTop + viewportHeight >= contentTop + contentHeight ? 100 : 0;
  }
  const fraction = (scrollTop - contentTop) / (contentHeight - viewportHeight);
  return Math.round(Math.min(1, Math.max(0, fraction)) * 100);
}
