// Shop is still in build: shows the notice and holds every route that places an order.
// To open the shop, remove this file and its <script> tag from the shop pages.
(() => {
  const SHOP = 'nosmo-technology-limited-shop.fourthwall.com';
  const css = document.createElement('style');
  css.textContent = `
#build-notice{box-sizing:border-box;background:#deff22;color:#171914;padding:8px 10px;text-align:center;font:600 clamp(13px,1.2vw + 8.5px,15px)/1.4 Inter,Arial,sans-serif;letter-spacing:0}
.shop-nav>#build-notice{grid-column:1/-1;margin:-7px -8px 0}
.shop-nav .shop-menu-panel{max-height:calc(100dvh - 104px)!important}
@media(max-width:720px){.shop-nav>#build-notice{margin-inline:-4px}}
#build-notice strong{font-weight:850}
#build-toast{position:fixed;inset:auto 0 24px;margin:0 auto;width:fit-content;max-width:calc(100vw - 32px);box-sizing:border-box;border:0;border-radius:8px;background:#deff22;color:#171914;padding:14px 18px;font:700 15px/1.4 Inter,Arial,sans-serif;text-align:center;box-shadow:0 8px 30px #000b}
a.order,a[href*="${SHOP}"]:not([href*="/pages/"]),a[href^="mailto:"][href*="subject=NOSMO%20order"]{opacity:.5}`;
  document.head.append(css);

  // The showroom also runs inside the shop home, which already carries the notice.
  if (window.top === window.self) {
    const bar = document.createElement('div');
    bar.id = 'build-notice';
    bar.setAttribute('role', 'note');
    bar.innerHTML = '<strong>Still in build.</strong> Look around, you can’t order yet.';
    // The shop and showroom scroll past their top on load, so there it sits in the sticky header.
    // The showroom measures that header, so its scroll positions stay right.
    const place = () => (document.querySelector('.shop-nav, .site-header') || document.body).prepend(bar);
    if (document.readyState === 'loading') addEventListener('DOMContentLoaded', place);
    else place();
  }

  const isOrder = link => {
    if (link.classList.contains('order') || (link.hostname === SHOP && !link.pathname.includes('/pages/'))) return true;
    if (link.protocol !== 'mailto:') return false;
    return /\border\b/i.test(new URLSearchParams(link.search).get('subject') || '');
  };
  let toast, timer;
  function hold(event) {
    const link = event.target.closest?.('a[href]');
    if (!link || !isOrder(link)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'build-toast';
      toast.setAttribute('role', 'status');
      toast.popover = 'manual'; // Top layer, so it also shows above open product dialogs.
      document.body.append(toast);
    }
    if (toast.matches(':popover-open')) toast.hidePopover();
    toast.showPopover();
    toast.textContent = 'Still in build. You can’t order yet.';
    clearTimeout(timer);
    timer = setTimeout(() => toast.hidePopover(), 4000);
  }
  addEventListener('click', hold, true);
  addEventListener('auxclick', hold, true);
})();
