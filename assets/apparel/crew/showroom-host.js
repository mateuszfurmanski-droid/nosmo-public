// Keep the original module in its own document. Only the shop home mounts it.
export function mountShowroom(host, back, cartLink) {
  const frame = document.createElement('iframe');
  frame.id = 'nosmo-showroom';
  frame.title = 'NOSMO Work Apparel — Showroom, fitting room and workshop';
  frame.allow = 'autoplay';
  frame.src = './showroom/?v=en2';
  const fallback = host.querySelector('a');
  const count = document.getElementById('shop-cart-count');
  const child = () => !host.hidden && frame.contentDocument?.documentElement.hasAttribute('data-embedded')
    ? frame.contentDocument : null;
  function update() {
    const doc = child();
    if (!doc) return;
    const n = doc.getElementById('cart-count').textContent;
    count.textContent = n;
    count.hidden = n === '0';
    count.parentElement.setAttribute('aria-label', count.hidden ? 'Shopping cart' : 'Shopping cart · Showroom ' + n);
    if (!doc.getElementById('back-button').disabled) back.setAttribute('aria-label', 'Back in showroom');
    else back.setAttribute('aria-label', Number(history.state?.nosmoStoreDepth || 0) ? 'Back in shop' : 'Back to NOSMO Technology');
  }
  frame.addEventListener('load', () => {
    const doc = child();
    if (!doc && !host.hidden) {
      frame.hidden = true;
      fallback.hidden = false;
      return;
    }
    update();
  });
  frame.addEventListener('showroom-change', update);
  cartLink.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const open = child()?.getElementById('cart-button');
    if (!open) return; // Deep catalogue links still have the standalone cart.
    event.preventDefault();
    cartLink.closest('dialog').close();
    open.click();
  });
  return {
    show(visible) {
      host.hidden = !visible;
      if (!visible) {
        frame.dispatchEvent(new Event('showroom-hide'));
        return;
      }
      if (!frame.isConnected) host.prepend(frame);
      else frame.dispatchEvent(new Event('showroom-show'));
      update();
    },
    home() { child()?.querySelector('.brand[data-route="salon"]')?.click(); },
    back() {
      const doc = child();
      const dialog = doc?.querySelector('dialog[open]');
      if (dialog) { dialog.close(); return true; }
      const button = doc?.getElementById('back-button');
      if (!button || button.disabled) return false;
      button.click();
      return true;
    }
  };
}
