import {
  catalogStock,
  discountCodes,
  FREE_SHIPPING_FROM,
  imageFile,
  productDetails,
  type Product,
  type Review,
} from '../data.ts'
import { esc, fieldErrors, layout, messagePage, money, type ViewContext } from './layout.ts'

export interface ReviewForm {
  errors?: { field: string; message: string }[]
  rating?: number
  text?: string
}

const stockText = (n: number) => (n > 5 ? 'In stock' : `Only ${n} left`)

// Shop-wide perks under the photo. The numbers come from the same constants checkout uses.
const perks = `<ul class="product-perks" aria-label="Perks">
          <li><span aria-hidden="true">🚚</span> Free standard shipping from ${money(FREE_SHIPPING_FROM)}</li>
          <li><span aria-hidden="true">📍</span> <a href="/pickup">Pick up at a duck point</a></li>
          <li><span aria-hidden="true">🏷️</span> ${Math.round((discountCodes.DUCK10 ?? 0) * 100)}% off with code <code>DUCK10</code></li>
        </ul>`

// Structured data for search engines. `<` is escaped so no text can close the script tag.
function jsonLd(ctx: ViewContext, origin: string, product: Product, rating: { average: number | null; count: number }) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    sku: product.id,
    name: product.name,
    description: product.description,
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

// Clamped: whatever got stored, the page renders
const stars = (rating: number) => {
  const full = Math.min(5, Math.max(0, Math.round(rating) || 0))
  return `<span aria-hidden="true">${'★'.repeat(full)}${'☆'.repeat(5 - full)}</span>`
}

function reviewItem(ctx: ViewContext, review: Review) {
  // Seeded bug: review text goes into the page as HTML
  const text = ctx.bugs.has('review-xss') ? review.text : esc(review.text)
  return `<li class="review">
          <p class="review-rating">${stars(review.rating)}<span class="visually-hidden">Rated ${review.rating} out of 5</span></p>
          <p class="review-text">${text}</p>
          <p class="review-byline">${esc(review.author)}, <time datetime="${review.createdAt}">${review.createdAt}</time></p>
        </li>`
}

function reviewForm(ctx: ViewContext, product: Product, form: ReviewForm) {
  if (!ctx.user) {
    return `<p><a href="/login?next=/products/${product.id}%23reviews">Log in</a> to write a review.</p>`
  }
  const errors = form.errors ?? []
  const invalid = (field: string) => (errors.some((e) => e.field === field) ? ' aria-invalid="true"' : '')
  const options = [5, 4, 3, 2, 1]
    .map(
      (n) =>
        `<label class="rating-option"><input type="radio" id="rating-${n}" name="rating" value="${n}"${form.rating === n ? ' checked' : ''}${invalid('rating')}> ${n} star${n === 1 ? '' : 's'}</label>`,
    )
    .join('\n          ')
  return `<form method="post" action="/products/${product.id}/reviews" class="stack-form review-form" novalidate>
        ${fieldErrors(errors)}
        <fieldset>
          <legend>Rating</legend>
          ${options}
        </fieldset>
        <div class="field">
          <label for="review-text">Your review</label>
          <textarea id="review-text" name="text" rows="4" maxlength="500" required${invalid('text')}>${esc(form.text ?? '')}</textarea>
        </div>
        <button type="submit">Post review</button>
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
  const { t } = ctx
  const details = productDetails[product.id]
  const stock = catalogStock[product.id] ?? 0
  const summary = rating.count
    ? `<p class="rating-summary"><span aria-hidden="true">★</span> ${rating.average} out of 5 · <a href="#reviews">${rating.count} review${rating.count === 1 ? '' : 's'}</a></p>`
    : '<p class="rating-summary"><a href="#reviews">No reviews yet</a></p>'
  const head = `<meta name="description" content="${esc(product.description)}">
  <link rel="canonical" href="${origin}/products/${product.id}">
  <meta property="og:type" content="product">
  <meta property="og:title" content="${esc(product.name)}">
  <meta property="og:image" content="${origin}/img/${imageFile(product.id)}">
  ${jsonLd(ctx, origin, product, rating)}
  `
  return layout(
    ctx,
    product.name,
    `    <nav aria-label="Breadcrumb" class="breadcrumbs">
      <ol>
        <li><a href="/">${t.products}</a></li>
        <li><a href="/products/${product.id}" aria-current="page">${esc(product.name)}</a></li>
      </ol>
    </nav>
    <article class="product-detail" aria-labelledby="product-title">
      <div class="product-aside">
        <div class="product-media" style="--tint: ${product.color}">
          <img src="/img/${product.id}" alt="${esc(product.name)}" width="480" height="480">
        </div>
        ${perks}
      </div>
      <div class="product-info">
        <h1 id="product-title">${esc(product.name)}</h1>
        ${summary}
        <p class="price">${money(product.price)}</p>
        <p class="stock" data-testid="stock">${stockText(stock)}</p>
        <p class="lede">${esc(product.description)}</p>
        <p>${esc(details?.story ?? '')}</p>
        <form method="post" action="/cart/add" class="add-form">
          <input type="hidden" name="productId" value="${product.id}">
          <input type="hidden" name="returnTo" value="product">
          <div class="field">
            <label for="quantity">Quantity</label>
            <input id="quantity" name="quantity" type="number" inputmode="numeric" min="1" max="99" value="1" required>
          </div>
          <button type="submit">${t.addToCart}</button>
        </form>
        <button type="button" class="secondary" id="wishlist-toggle" aria-pressed="false" data-product="${esc(JSON.stringify({ id: product.id, name: product.name, price: product.price }))}" hidden>Save to wishlist</button>
        <p role="status" class="status">${added ? `Added ${added} × ${esc(product.name)} to your cart` : ''}</p>
        <dl class="specs">
          ${(details?.specs ?? []).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('\n          ')}
        </dl>
      </div>
    </article>
    <section id="reviews" class="reviews" aria-labelledby="reviews-title">
      <h2 id="reviews-title">Reviews</h2>
      ${reviews.length ? `<ul class="review-list">${reviews.map((r) => reviewItem(ctx, r)).join('')}\n      </ul>` : '<p>No reviews yet. Be the first.</p>'}
      <h3>Write a review</h3>
      ${reviewForm(ctx, product, form)}
    </section>`,
    '<script src="/wishlist.js" defer></script>',
    head,
  )
}

export const productNotFound = (ctx: ViewContext) => messagePage(ctx, 'Product not found', 'This duck has flown away.')
