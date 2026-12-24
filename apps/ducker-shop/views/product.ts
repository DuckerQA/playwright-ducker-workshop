import {
  catalogStock,
  discountCodes,
  FREE_SHIPPING_FROM,
  imageFile,
  productDetails,
  products,
  type Product,
  type Review,
} from '../data.ts'
import { translateText } from '../i18n.ts'
import { esc, fieldErrors, layout, messagePage, money, type ViewContext } from './layout.ts'

// Seeded bug: an off-by-one picks the next product's photo
const photoOf = (ctx: ViewContext, product: Product) =>
  ctx.bugs.has('product-photo-mismatch')
    ? products[(products.findIndex((p) => p.id === product.id) + 1) % products.length]!.id
    : product.id

export interface ReviewForm {
  errors?: { field: string; message: string }[]
  rating?: number
  text?: string
}

const stockText = ({ tr }: ViewContext, n: number) => (n > 5 ? tr('In stock') : tr('Only {n} left', { n }))

// Shop-wide perks under the photo. The numbers come from the same constants checkout uses.
const perks = ({ tr }: ViewContext) => `<ul class="product-perks" aria-label="${tr('Perks')}">
          <li><span aria-hidden="true">🚚</span> ${tr('Free standard shipping from {amount}', { amount: money(FREE_SHIPPING_FROM) })}</li>
          <li><span aria-hidden="true">📍</span> <a href="/pickup">${tr('Pick up at a duck point')}</a></li>
          <li><span aria-hidden="true">🏷️</span> ${tr('{percent}% off with code {code}', { percent: Math.round((discountCodes.DUCK10 ?? 0) * 100), code: '<code>DUCK10</code>' })}</li>
        </ul>`

// Structured data for search engines. `<` is escaped so no text can close the script tag.
function jsonLd(ctx: ViewContext, origin: string, product: Product, rating: { average: number | null; count: number }) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    sku: product.id,
    name: product.name,
    description: translateText(ctx.lang, product.description),
    image: `${origin}/img/${imageFile(product.id)}`,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'USD',
      // Seeded bug: the cents get lost (14.50 -> 14)
      price: ctx.bugs.has('jsonld-price') ? Math.trunc(product.price) : product.price.toFixed(2),
      availability: 'https://schema.org/InStock',
    },
    ...(rating.count && {
      aggregateRating: { '@type': 'AggregateRating', ratingValue: rating.average, reviewCount: rating.count },
    }),
  }
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`
}

// 4.5 in English, 4,5 in German, Spanish and Polish
const average = ({ lang }: ViewContext, value: number) => (lang === 'en' ? String(value) : value.toLocaleString(lang))

// Clamped: whatever got stored, the page renders
const stars = (rating: number) => {
  const full = Math.min(5, Math.max(0, Math.round(rating) || 0))
  return `<span aria-hidden="true">${'★'.repeat(full)}${'☆'.repeat(5 - full)}</span>`
}

function reviewItem(ctx: ViewContext, review: Review) {
  // Seeded reviews have translations, the ones people post stay as written.
  // Seeded bug: review text goes into the page as HTML
  const translated = translateText(ctx.lang, review.text)
  const text = ctx.bugs.has('review-xss') ? translated : esc(translated)
  return `<li class="review">
          <p class="review-rating">${stars(review.rating)}<span class="visually-hidden">${ctx.tr('Rated {rating} out of 5', { rating: review.rating })}</span></p>
          <p class="review-text">${text}</p>
          <p class="review-byline">${esc(review.author)}, <time datetime="${review.createdAt}">${review.createdAt}</time></p>
        </li>`
}

function reviewForm(ctx: ViewContext, product: Product, form: ReviewForm) {
  const { tr } = ctx
  if (!ctx.user) {
    return `<p>${tr('{start}Log in{end} to write a review.', { start: `<a href="/login?next=/products/${product.id}%23reviews">`, end: '</a>' })}</p>`
  }
  // Validation messages come from the store in English
  const errors = (form.errors ?? []).map((e) => ({ ...e, message: translateText(ctx.lang, e.message) }))
  const invalid = (field: string) => (errors.some((e) => e.field === field) ? ' aria-invalid="true"' : '')
  const options = [5, 4, 3, 2, 1]
    .map(
      (n) =>
        `<label class="rating-option"><input type="radio" id="rating-${n}" name="rating" value="${n}"${form.rating === n ? ' checked' : ''}${invalid('rating')}> ${n === 1 ? tr('{n} star', { n }) : tr('{n} stars', { n })}</label>`,
    )
    .join('\n          ')
  return `<form method="post" action="/products/${product.id}/reviews" class="stack-form review-form" novalidate>
        ${fieldErrors(ctx, errors)}
        <fieldset>
          <legend>${tr('Rating')}</legend>
          ${options}
        </fieldset>
        <div class="field">
          <label for="review-text">${tr('Your review')}</label>
          <textarea id="review-text" name="text" rows="4" maxlength="500" required${invalid('text')}>${esc(form.text ?? '')}</textarea>
        </div>
        <button type="submit">${tr('Post review')}</button>
      </form>`
}

export function productPage(
  ctx: ViewContext,
  product: Product,
  {
    reviews,
    rating,
    added,
    form = {},
    origin,
  }: {
    reviews: Review[]
    rating: { average: number | null; count: number }
    added?: number
    form?: ReviewForm
    // Open Graph and structured data need absolute URLs
    origin: string
  },
) {
  const { t, tr } = ctx
  const details = productDetails[product.id]
  const description = translateText(ctx.lang, product.description)
  const stock = catalogStock[product.id] ?? 0
  const summary = rating.count
    ? `<p class="rating-summary"><span aria-hidden="true">★</span> ${tr('{average} out of 5', { average: average(ctx, rating.average!) })} · <a href="#reviews">${rating.count === 1 ? tr('{n} review', { n: rating.count }) : tr('{n} reviews', { n: rating.count })}</a></p>`
    : `<p class="rating-summary"><a href="#reviews">${tr('No reviews yet')}</a></p>`
  const head = `<meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${origin}/products/${product.id}">
  <meta property="og:type" content="product">
  <meta property="og:title" content="${esc(product.name)}">
  <meta property="og:image" content="${origin}/img/${imageFile(product.id)}">
  ${jsonLd(ctx, origin, product, rating)}
  `
  return layout(
    ctx,
    product.name,
    `    <nav aria-label="${tr('Breadcrumb')}" class="breadcrumbs">
      <ol>
        <li><a href="/">${t.products}</a></li>
        <li><a href="/products/${product.id}" aria-current="page">${esc(product.name)}</a></li>
      </ol>
    </nav>
    <article class="product-detail" aria-labelledby="product-title">
      <div class="product-aside">
        <div class="product-media" style="--tint: ${product.color}">
          <img src="/img/${photoOf(ctx, product)}" alt="${esc(product.name)}" width="480" height="480">
        </div>
        ${perks(ctx)}
      </div>
      <div class="product-info">
        <h1 id="product-title">${esc(product.name)}</h1>
        ${summary}
        <p class="price">${money(product.price)}</p>
        <p class="stock" data-testid="stock">${stockText(ctx, stock)}</p>
        <p class="lede">${esc(description)}</p>
        <p>${esc(translateText(ctx.lang, details?.story ?? ''))}</p>
        <form method="post" action="/cart/add" class="add-form">
          <input type="hidden" name="productId" value="${product.id}">
          <input type="hidden" name="returnTo" value="product">
          <div class="field">
            <label for="quantity">${tr('Quantity')}</label>
            <input id="quantity" name="quantity" type="number" inputmode="numeric" min="1" max="99" value="1" required>
          </div>
          <button type="submit">${t.addToCart}</button>
        </form>
        <button type="button" class="secondary" id="wishlist-toggle" aria-pressed="false" data-product="${esc(JSON.stringify({ id: product.id, name: product.name, price: product.price }))}" hidden>${tr('Save to wishlist')}</button>
        <p role="status" class="status">${added ? tr('Added {n} × {name} to your cart', { n: added, name: esc(product.name) }) : ''}</p>
        <dl class="specs">
          ${(details?.specs ?? []).map(([k, v]) => `<div><dt>${esc(translateText(ctx.lang, k))}</dt><dd>${esc(translateText(ctx.lang, v))}</dd></div>`).join('\n          ')}
        </dl>
      </div>
    </article>
    <section id="reviews" class="reviews" aria-labelledby="reviews-title">
      <h2 id="reviews-title">${tr('Reviews')}</h2>
      ${reviews.length ? `<ul class="review-list">${reviews.map((r) => reviewItem(ctx, r)).join('')}\n      </ul>` : `<p>${tr('No reviews yet. Be the first.')}</p>`}
      <h3>${tr('Write a review')}</h3>
      ${reviewForm(ctx, product, form)}
    </section>`,
    '<script src="/wishlist.js" defer></script>',
    head,
  )
}

export const productNotFound = (ctx: ViewContext) => messagePage(ctx, 'Product not found', 'This duck has flown away.')
