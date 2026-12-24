import { clientBugs } from '../bugs.ts'
import { imageFile, newArrivals, type Product } from '../data.ts'
import { translateText } from '../i18n.ts'
import { esc, layout, money, type ViewContext } from './layout.ts'

export interface CartLine {
  product: Product
  quantity: number
}

// Shown until the personalised offer arrives, so the bar never changes height (no layout shift)
const DEFAULT_PROMO = 'Free standard shipping on orders from $50'

export function homePage(ctx: ViewContext, products: Product[], added?: Product) {
  const { t, tr } = ctx
  const cards = products
    .map((p, i) => {
      const alt = ctx.bugs.has('alt-missing')
        ? ''
        : ` alt="${ctx.bugs.has('alt-filename') ? imageFile(p.id) : esc(p.name)}"`
      return `
    <article class="product-card" aria-labelledby="product-${p.id}">
      <div class="product-media" style="--tint: ${p.color}">
        <span class="sku" aria-hidden="true">${tr('No. {n}', { n: String(i + 1).padStart(2, '0') })}</span>
        <img src="/img/${p.id}"${alt} width="160" height="160">
      </div>
      <h2 id="product-${p.id}"><a href="/products/${p.id}">${esc(p.name)}</a></h2>${newArrivals.has(p.id) ? `\n      <p class="new-tag">${tr('New')}</p>` : ''}
      <p>${esc(translateText(ctx.lang, p.description))}</p>
      <p class="price">${money(p.price)}</p>
      <form method="post" action="/cart/add">
        <input type="hidden" name="productId" value="${p.id}">
        <button type="submit"${ctx.bugs.has('tabindex-positive') && p.id === 'astronaut' ? ' tabindex="1"' : ''}>${t.addToCart}</button>
      </form>
      <button type="button" class="secondary" data-quick-view="${p.id}" hidden>${tr('Quick view')}<span class="visually-hidden"> ${esc(p.name)}</span></button>
      ${ctx.bugs.has('overlay') ? '<div class="promo-overlay"></div>' : ''}
    </article>`
    })
    .join('')
  // Seeded bug: the promo bar marked up as a heading for its looks
  const promoTag = ctx.bugs.has('promo-heading') ? 'h2' : 'p'
  return layout(
    ctx,
    t.products,
    `    <${promoTag} class="promo-bar" id="promo-bar">${ctx.bugs.has('promo-layout-shift') ? '' : tr(DEFAULT_PROMO)}</${promoTag}>
    <div class="hero">
      <div class="hero-copy">
        <p class="eyebrow">${tr('Hand-picked for QA engineers')}</p>
        <h1>${t.heroTitle}</h1>
        <p class="lede">${tr('Explain the bug to a duck before you explain it to the team. Every duck ships with a free rubber-duck debugging session.')}</p>
        <ul class="perks">
          <li>${tr('Free standard shipping from $50')}</li>
          <li>${tr('Delivery in 1 to 30 days, you pick the date')}</li>
          <li>${tr('Sandbox cards for testing checkout')}</li>
        </ul>
      </div>
      <div class="hero-art" aria-hidden="true">
        <span class="stamp">QA<b>${tr('Passed')}</b>${tr('No. {n}', { n: '0451' })}</span>
        <img src="/img/debug" alt="" width="200" height="200">
        <img src="/img/flaky" alt="" width="260" height="260">
        <img src="/img/hotfix" alt="" width="180" height="180">
      </div>
    </div>
    <div class="section-head" aria-hidden="true"><strong>${tr('The flock')}</strong><span>${tr('{n} ducks, all tested', { n: products.length })}</span></div>
    <p role="status" class="status">${added ? esc(t.added(added.name)) : ''}</p>
    <section class="product-grid" aria-label="${t.products}">${cards}
    </section>
    <div class="modal-backdrop" hidden></div>
    <div id="quick-view" class="modal" role="dialog" aria-modal="true" aria-labelledby="quick-view-title" hidden>
      <div class="product-media"><img id="quick-view-image" src="" alt="" width="160" height="160"></div>
      <h2 id="quick-view-title"></h2>
      <p id="quick-view-description"></p>
      <p class="price" id="quick-view-price"></p>
      <form method="post" action="/cart/add">
        <input type="hidden" name="productId" id="quick-view-product">
        <button type="submit">${t.addToCart}</button>
      </form>
      <button type="button" class="secondary" id="quick-view-close">${tr('Close')}</button>
    </div>`,
    `<script id="quick-view-data" type="application/json">${JSON.stringify({
      ...clientBugs([...ctx.bugs].filter((b) => b.startsWith('modal-'))),
      products: products.map(({ id, name, description, price }) => ({
        id,
        name,
        description: translateText(ctx.lang, description),
        price,
      })),
    })}</script>
  <script src="/quick-view.js" defer></script>
  <script src="/promo.js" defer></script>`,
  )
}

export function cartPage(ctx: ViewContext, lines: CartLine[]) {
  const { t, tr } = ctx
  if (!lines.length) {
    return layout(ctx, t.cart, `    <h1>${tr('Your cart')}</h1>\n    <p>${tr('Your cart is empty.')}</p>`)
  }
  const rows = lines
    .map(
      (l) => `
        <tr>
          <th scope="row"><span class="cart-name" data-testid="product-title">${esc(l.product.name)}</span></th>
          <td>${l.quantity}</td>
          <td>${money(l.product.price * l.quantity)}</td>
        </tr>`,
    )
    .join('')
  const total = lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0)
  return layout(
    ctx,
    t.cart,
    `    <h1>${tr('Your cart')}</h1>
    <table>
      <caption class="visually-hidden">${tr('Cart items')}</caption>
      <thead><tr><th scope="col">${tr('Product')}</th><th scope="col">${tr('Quantity')}</th><th scope="col">${tr('Subtotal')}</th></tr></thead>
      <tbody>${rows}
      </tbody>
      <tfoot><tr><th scope="row" colspan="2">${tr('Total')}</th><td data-testid="cart-total">${money(total)}</td></tr></tfoot>
    </table>
    <p><a class="button" href="/checkout">${tr('Proceed to checkout')}</a></p>`,
  )
}

// A rubber duck floating on a ripple, coloured per product. Transparent: the card tints the background.
export function productImage(product: Product) {
  const c = product.color
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
  <ellipse cx="84" cy="136" rx="58" ry="7" fill="#13203a" opacity="0.08"/>
  <path d="M26 104c0-22 22-34 52-34 18 0 30-10 30-22 14 2 26 18 26 36 0 28-24 50-58 50-28 0-50-12-50-30z" fill="${c}"/>
  <circle cx="64" cy="54" r="27" fill="${c}"/>
  <path d="M66 98c10 16 34 18 48 4" fill="none" stroke="#13203a" stroke-opacity="0.18" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="54" cy="44" rx="9" ry="6" fill="#fff" opacity="0.35"/>
  <path d="M38 58c-12-2-22 2-26 8 8 4 18 5 27 1z" fill="#f08a24"/>
  <circle cx="58" cy="50" r="4.5" fill="#13203a"/>
  <circle cx="59.5" cy="48.5" r="1.4" fill="#fff"/>
  <path d="M20 142c10-6 20-6 30 0s20 6 30 0 20-6 30 0 20 6 30 0" fill="none" stroke="#2f6fb5" stroke-opacity="0.35" stroke-width="3" stroke-linecap="round"/>
</svg>`
}

export const wishlistPage = (ctx: ViewContext) =>
  layout(
    ctx,
    ctx.tr('Wishlist'),
    `    <h1>${ctx.tr('Your wishlist')}</h1>
    <p>${ctx.tr('Saved on this device only. Logging out clears it.')}</p>
    <p role="status" id="wishlist-status" class="status"></p>
    <ul id="wishlist-items" class="wishlist" aria-label="${ctx.tr('Saved ducks')}"></ul>
    <p id="wishlist-fallback">${ctx.tr('The wishlist needs JavaScript. See {link}.', { link: `<a href="/">${ctx.tr('all products')}</a>` })}</p>`,
    '<script src="/wishlist.js" defer></script>',
  )
