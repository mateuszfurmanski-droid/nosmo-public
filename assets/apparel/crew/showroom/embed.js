// No URL flag or cross-origin messages. The standalone route keeps its own
// header, document height, history and scroll position.
export function attachToShop() {
  const frame = window.frameElement;
  if (frame?.id !== 'nosmo-showroom') return null;
  const root = document.documentElement;
  const host = window.parent;
  const header = frame.ownerDocument.querySelector('.shop-nav');
  const headerHeight = () => Math.ceil(header.getBoundingClientRect().height);
  const footer = document.querySelector('.site-footer');
  footer.querySelector('span').replaceWith(document.querySelector('.room-nav'));
  footer.querySelector('a:not([data-route])').target = '_top';
  root.dataset.embedded = '';
  function viewport() {
    // The iframe resizes to the document, so use the shop viewport, never its own vh.
    root.style.setProperty('--fit-height', Math.max(350, Math.min(720, host.innerHeight - headerHeight() - 58)) + 'px');
    const rect = frame.getBoundingClientRect();
    if (rect.height <= 0) return;
    const top = Math.max(0, headerHeight() - rect.top);
    const bottom = Math.min(rect.height, host.innerHeight - rect.top);
    root.style.setProperty('--visible-top', top + 'px');
    root.style.setProperty('--visible-height', Math.max(0, bottom - top) + 'px');
  }
  function resize() {
    const height = Math.ceil(document.body.getBoundingClientRect().height);
    if (height && frame.height !== String(height)) frame.height = String(height);
    viewport();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(document.body);
  host.addEventListener('resize', viewport);
  host.addEventListener('scroll', viewport, {passive:true});
  const playing = new Set();
  frame.addEventListener('showroom-hide', () => {
    for (const video of document.querySelectorAll('video')) {
      if (!video.paused) { playing.add(video); video.pause(); }
    }
  });
  frame.addEventListener('showroom-show', () => {
    resize();
    for (const video of playing) if (video.isConnected) video.play().catch(() => {});
    playing.clear();
  });
  function focusStage() {
    const top = host.scrollY + frame.getBoundingClientRect().top - headerHeight();
    host.scrollTo(0, Math.max(0, top));
    viewport();
  }
  // Keep the close button accessible when opening a drawer from below the fold.
  new MutationObserver(records => {
    if (records.some(record => record.target.open && record.target.id !== "full-figure")) focusStage();
  }).observe(document.body, {subtree:true, attributes:true, attributeFilter:['open']});
  // Fixed positioning in a child document stops at the frame border.
  // Leave a spacer to preserve both the catalogue and the outer scroll offset.
  let spacer, savedStyle, overflow;
  const page = frame.ownerDocument.documentElement;
  function expand(open) {
    if (open && !spacer) {
      savedStyle = frame.style.cssText;
      overflow = page.style.overflow;
      spacer = frame.ownerDocument.createElement('div');
      spacer.style.height = frame.getBoundingClientRect().height + 'px';
      frame.before(spacer);
      Object.assign(frame.style, {position:'fixed', inset:'0', width:'100%', height:'100%', zIndex:'2147483647'});
      page.style.overflow = 'hidden';
    } else if (!open && spacer) {
      frame.style.cssText = savedStyle;
      page.style.overflow = overflow;
      spacer.remove();
      spacer = null;
      resize();
    }
  }
  return {host, focusStage, expand, update: () => frame.dispatchEvent(new Event('showroom-change'))};
}
