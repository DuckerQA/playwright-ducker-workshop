// Seeded bugs. Start the shop with BUGS=overlay,contrast to switch them on.
// Every bug names the spec that must catch it: `npm run fault-injection` turns each
// bug on alone and fails if its spec still passes (a test that can't fail is worthless).

import { randomUUID } from 'node:crypto'

export const BUGS = {
  // --- UI ---
  overlay: {
    description: 'An invisible element covers the "Add to cart" buttons',
    article: '3d-view-tool',
    caughtBy: 'tests/cart/add-to-cart.spec.ts',
  },
  'card-link-covers-buttons': {
    description: 'The card-wide product link covers the buttons: "Add to cart" opens the product page instead',
    article: 'mastering-locators',
    caughtBy: 'tests/cart/add-to-cart.spec.ts',
  },
  'cart-noop': {
    description: 'Add to cart shows the success message but does not store the item',
    article: 'law-of-assertions',
    caughtBy: 'tests/cart/add-to-cart.spec.ts',
  },
  'payment-error-leak': {
    description: 'A declined card shows the raw status code and internal decline reason',
    article: 'law-of-assertions',
    caughtBy: 'tests/checkout/payment-errors.spec.ts',
  },
  'analytics-wrong-value': {
    description: 'The purchase analytics event reports the order value in cents',
    article: 'law-of-assertions',
    caughtBy: 'tests/checkout/payload-and-analytics.spec.ts',
  },
  'dashboard-wrong-total': {
    description: '"Total spent" on the account dashboard ignores shipping costs',
    article: 'law-of-assertions',
    caughtBy: 'tests/account/dashboard.spec.ts',
  },
  'delete-wrong-user': {
    description: 'Delete in the admin users table removes the first user instead of the selected one',
    article: 'mastering-locators',
    caughtBy: 'tests/admin/users-table.spec.ts',
  },
  'filter-case-sensitive': {
    description: 'The users filter only matches exact case ("JANE" finds nothing)',
    article: 'mastering-locators',
    caughtBy: 'tests/admin/users-table.spec.ts',
  },
  'de-untranslated': {
    description: 'The German shop still shows "Add to cart" in English',
    article: 'mastering-locators',
    caughtBy: 'tests/i18n/locale.spec.ts',
  },
  'es-status-untranslated': {
    description: 'The Spanish shop confirms "added to cart" in English',
    article: 'mastering-locators',
    caughtBy: 'tests/i18n/locale.spec.ts',
  },
  'lang-cookie-ignored': {
    description: 'The language switcher forgets the choice: the next page is back in English',
    article: 'mastering-locators',
    caughtBy: 'tests/i18n/switcher.spec.ts',
  },
  'pl-diacritics-stripped': {
    description: 'The Polish hero title loses its diacritics ("testerow" instead of "testerów")',
    article: 'mastering-locators',
    caughtBy: 'tests/i18n/locale.spec.ts',
  },
  // --- Accessibility ---
  contrast: {
    description: 'Prices use light grey text (about 1.7:1, WCAG 1.4.3 needs 4.5:1)',
    article: 'color-and-contrast',
    caughtBy: 'tests/a11y/pages.a11y.spec.ts',
  },
  'alt-missing': {
    description: 'Product images have no alt attribute (WCAG 1.1.1)',
    article: 'missing-alt-text',
    caughtBy: 'tests/a11y/pages.a11y.spec.ts',
  },
  'label-missing': {
    description: 'Login inputs have a placeholder but no label (WCAG 1.3.1, 4.1.2)',
    article: 'mastering-locators',
    caughtBy: 'tests/auth/login.spec.ts',
  },
  'login-ignores-next': {
    description: 'The login form always lands on /account, ignoring the page that sent the visitor to log in',
    article: 'advanced-authentication',
    caughtBy: 'tests/product/reviews.spec.ts',
  },
  'login-no-error': {
    description: 'A wrong password reloads the form without any error message (WCAG 3.3.1)',
    article: 'folder-struture-automation-testing',
    caughtBy: 'tests/auth/login.spec.ts',
  },
  // --- API and security ---
  'api-shape': {
    description: 'GET /api/products returns prices as strings instead of numbers',
    article: 'law-of-assertions',
    caughtBy: 'tests/api/products.api.spec.ts',
  },
  'login-200-no-session': {
    description: 'POST /api/auth/login answers 200 with the user, but never sets the session cookie',
    article: 'advanced-authentication',
    caughtBy: 'tests/api/auth.api.spec.ts',
  },
  'session-survives-logout': {
    description: 'Logout clears the cookie but the server keeps the session valid',
    article: 'advanced-authentication',
    caughtBy: 'tests/api/auth.api.spec.ts',
  },
  'totp-not-enforced': {
    description: 'The login API lets a 2FA account in without a verification code',
    article: 'advanced-authentication',
    caughtBy: 'tests/api/auth.api.spec.ts',
  },
  'role-escalation': {
    description: 'Any logged-in user can list all users through GET /api/users',
    article: 'securing-secrets-playwright',
    caughtBy: 'tests/api/users.api.spec.ts',
  },
  'editor-can-delete': {
    description: 'Editors have no Delete button, but the server lets them delete users (API and form route)',
    article: 'stop-writing-helpers',
    caughtBy: 'tests/auth/roles.spec.ts',
  },
  'validation-missing': {
    description: 'POST /api/users accepts an invalid email address',
    article: 'data-driven-testing',
    caughtBy: 'tests/api/users.api.spec.ts',
  },
  'order-silent-fail': {
    description: 'POST /api/orders answers 200 with { processed: false } and stores nothing',
    article: 'law-of-assertions',
    caughtBy: 'tests/api/orders.api.spec.ts',
  },
  'order-idor': {
    description: "GET /api/orders/:id returns other customers' orders (IDOR)",
    article: 'law-of-assertions',
    caughtBy: 'tests/api/orders.api.spec.ts',
  },
  'price-from-client': {
    description: 'POST /api/orders trusts the unit price sent by the client',
    article: 'law-of-assertions',
    caughtBy: 'tests/api/orders.api.spec.ts',
  },
  'discount-ignored': {
    description: 'The DUCK10 code is accepted but the total is not reduced',
    article: 'law-of-assertions',
    caughtBy: 'tests/api/orders.api.spec.ts',
  },
  'error-leak': {
    description: 'API errors include the server stack trace',
    article: 'law-of-assertions',
    caughtBy: 'tests/api/errors.api.spec.ts',
  },
  // --- Mocking, flakiness, network and data ---
  'deals-no-retry': {
    description: 'The deals page gives up after one 5xx instead of retrying once',
    article: 'mocking-api-playwright',
    caughtBy: 'tests/mocking/error-states.spec.ts',
  },
  'deals-retry-flash': {
    description:
      'The deals error shows while the automatic retry is in flight, then disappears when the retry succeeds',
    article: 'mocking-api-playwright',
    caughtBy: 'tests/mocking/error-states.spec.ts',
  },
  'deals-error-blank': {
    description: 'When deals fail to load, the page stays empty: no error message, no retry button',
    article: 'mocking-api-playwright',
    caughtBy: 'tests/mocking/error-states.spec.ts',
  },
  'search-race': {
    description: 'A slow, older search response overwrites the results of the newer search',
    article: 'flaky-tests-and-timeouts',
    caughtBy: 'tests/flaky/race-condition.spec.ts',
  },
  'thirdparty-blocking': {
    description: 'Deals only render after the third-party chat widget loads; if it fails, nothing renders',
    article: 'network-debugging',
    caughtBy: 'tests/network/third-party.spec.ts',
  },
  'js-error': {
    description: 'The deals page throws an uncaught TypeError after rendering (the UI looks fine)',
    article: 'ninja-debugging',
    caughtBy: 'tests/debugging/no-js-errors.spec.ts',
  },
  'stock-ignores-zero': {
    description: 'A live stock update of 0 shows "Only 0 left" instead of "Sold out"',
    article: 'network-debugging',
    caughtBy: 'tests/network/websocket.spec.ts',
  },
  'pdf-free-plan': {
    description: 'POST /api/exports lets free-plan users create PDF exports',
    article: 'modular-architecture',
    caughtBy: 'tests/api/exports.api.spec.ts',
  },
  'export-empty': {
    description: 'The CSV export contains only the header row, no orders',
    article: 'flaky-tests-and-timeouts',
    caughtBy: 'tests/account/exports.spec.ts',
  },
  'salary-wrong-currency': {
    description: 'Salary bands for Germany are shown in USD instead of EUR',
    article: 'data-driven-testing',
    caughtBy: 'tests/data-driven/salary.spec.ts',
  },
  'register-duplicate-allowed': {
    description: 'Registration accepts an email that already exists if the case differs',
    article: 'data-driven-testing',
    caughtBy: 'tests/data-driven/register.spec.ts',
  },
  // --- Accessibility in depth ---
  'alt-filename': {
    description: 'Product images use the file name as alt text ("debug.webp")',
    article: 'missing-alt-text',
    caughtBy: 'tests/a11y/images.spec.ts',
  },
  'hover-contrast': {
    description: 'Buttons drop to about 1.5:1 contrast on hover (axe only checks the resting state)',
    article: 'color-and-contrast',
    caughtBy: 'tests/a11y/contrast.spec.ts',
  },
  'ghost-label': {
    description: 'The Cart link is labelled "Shopping bag" for screen readers while it shows "Cart" (WCAG 2.5.3)',
    article: 'accessibility-tree',
    caughtBy: 'tests/a11y/aria-snapshots.spec.ts',
  },
  'modal-no-trap': {
    description: 'Tab moves out of the open Quick view dialog into the page behind it',
    article: 'tracking-keyboard-focus',
    caughtBy: 'tests/a11y/focus.spec.ts',
  },
  'modal-tab-stuck': {
    description: 'Tab does nothing in the open Quick view dialog: focus stays inside, on one button, forever',
    article: 'tracking-keyboard-focus',
    caughtBy: 'tests/a11y/focus.spec.ts',
  },
  'modal-no-focus-return': {
    description:
      'Closing the Quick view dialog drops focus to <body> instead of the button that opened it (WCAG 2.4.3)',
    article: 'tracking-keyboard-focus',
    caughtBy: 'tests/a11y/focus.spec.ts',
  },
  'focus-outline-none': {
    description: 'Product buttons remove the focus outline (WCAG 2.4.7)',
    article: 'tracking-keyboard-focus',
    caughtBy: 'tests/a11y/focus.spec.ts',
  },
  'focus-outline-transparent': {
    description:
      'Product buttons keep a 3px solid focus outline, but transparent: style and width pass, nobody sees it',
    article: 'tracking-keyboard-focus',
    caughtBy: 'tests/a11y/focus.spec.ts',
  },
  'focus-thief': {
    description: 'A promo banner steals focus from the search box while the user types',
    article: 'tracking-keyboard-focus',
    caughtBy: 'tests/a11y/focus.spec.ts',
  },
  'tabindex-positive': {
    description: 'tabindex="1" on one product button makes it the first Tab stop on the page',
    article: 'visualizing-focus-order',
    caughtBy: 'tests/a11y/focus-order.spec.ts',
  },
  'css-order': {
    description: 'CSS order moves the first product card to the end visually, but not in the DOM/focus order',
    article: 'visualizing-focus-order',
    caughtBy: 'tests/a11y/focus-order.spec.ts',
  },
  'error-color-only': {
    description: 'Registration errors are shown only as red borders, without text (WCAG 1.4.1, 3.3.1)',
    article: 'emulate-vision-deficiencies',
    caughtBy: 'tests/a11y/form-errors.spec.ts',
  },
  'checkout-requires-js': {
    description: 'Checkout only works with JavaScript: the form fallback answers 405',
    article: 'progressive-enhancement',
    caughtBy: 'tests/progressive/no-js.spec.ts',
  },
  // --- Product page ---
  'jsonld-price': {
    description: 'The product structured data (JSON-LD) drops the cents from the price',
    article: 'product-page (planned)',
    caughtBy: 'tests/product/seo.spec.ts',
  },
  'review-xss': {
    description: 'Review text is rendered as HTML, so a review can inject markup and scripts (stored XSS)',
    article: 'product-page (planned)',
    caughtBy: 'tests/product/reviews.spec.ts',
  },
  'quantity-ignored': {
    description: 'The quantity picked on the product page is ignored: Add to cart always adds one',
    article: 'product-page (planned)',
    caughtBy: 'tests/product/product-page.spec.ts',
  },
  'product-404-crash': {
    description: 'An unknown product URL answers 500 instead of a 404 page',
    article: 'product-page (planned)',
    caughtBy: 'tests/product/product-page.spec.ts',
  },
  'review-rating-unvalidated': {
    description: 'The reviews API accepts any rating (0, 6, 2.5), so the average can leave the 1-5 range',
    article: 'product-page (planned)',
    caughtBy: 'tests/api/reviews.api.spec.ts',
  },
  // --- Pickup points (geolocation) ---
  'geo-swapped': {
    description:
      'The store finder sends longitude as latitude and the other way round, so the "nearest" point is wrong',
    article: 'simulating-geolocations',
    caughtBy: 'tests/geo/pickup.spec.ts',
  },
  'map-marker-off-by-one': {
    description: 'Clicking a pin on the pickup map shows the details of the next pickup point in the list',
    article: 'simulating-geolocations',
    caughtBy: 'tests/geo/pickup-map.spec.ts',
  },
  'geo-denied-hangs': {
    description: 'When location access is denied, the store finder says "Finding your location…" forever',
    article: 'simulating-geolocations',
    caughtBy: 'tests/geo/pickup.spec.ts',
  },
  // --- Time ---
  'sale-local-midnight': {
    description: "The flash-sale countdown runs to midnight in the shopper's time zone instead of midnight UTC",
    article: 'flaky-tests-and-timeouts',
    caughtBy: 'tests/clock/flash-sale.spec.ts',
  },
  // --- Performance ---
  'promo-layout-shift': {
    description: 'The home page promo bar starts empty and pushes the whole page down when its text arrives (CLS)',
    article: 'web-vitals (planned)',
    caughtBy: 'tests/performance/web-vitals.spec.ts',
  },
  // --- Storage and service worker ---
  'wishlist-survives-logout': {
    description: 'Logging out keeps the wishlist (IndexedDB) and caches, so the next person on the computer sees them',
    article: 'storage-service-workers-cache',
    caughtBy: 'tests/storage/wishlist.spec.ts',
  },
  'sw-caches-pages': {
    description: 'The service worker caches pages too, so an expired session still shows the account page from cache',
    article: 'storage-service-workers-cache',
    caughtBy: 'tests/storage/service-worker.spec.ts',
  },
  // --- Cross-browser ---
  'webkit-date-format': {
    description: 'Checkout fails in Safari only: an old user-agent "fix" sends the delivery date as dd/mm/yyyy',
    article: 'cross-browser-playwright',
    caughtBy: 'tests/checkout/critical-path.spec.ts',
    // Only WebKit takes the broken branch, so fault injection runs this spec there
    project: 'webkit',
  },
  // --- Visual ---
  'card-shadow-lost': {
    description: 'Product cards lose their offset shadow: every functional test passes, only a screenshot sees it',
    article: 'visual-regression-playwright',
    caughtBy: 'tests/visual/pages.visual.spec.ts',
    // Baselines are rendered on Linux (the CI image): the visual project only exists there
    project: 'visual',
    platform: 'linux',
  },
  // advanced-authentication examples
  'token-dead-on-arrival': {
    description: 'POST /api/auth/token issues tokens that are already expired (the lifetime is never added)',
    article: 'advanced-authentication',
    caughtBy: 'tests/auth/token-storage.spec.ts',
  },
  'me-ignores-expiry': {
    description:
      'GET /api/auth/me answers 200 for an expired session, so a "verify session" check keeps a dead session',
    article: 'advanced-authentication',
    caughtBy: 'tests/auth/verify-session.spec.ts',
  },
  // securing-secrets-playwright examples
  'expiry-no-notice': {
    description: 'An expired session sends the shopper to the login page without saying why',
    article: 'securing-secrets-playwright',
    caughtBy: 'tests/auth/session-expiry.spec.ts',
  },
  // folder-struture-automation-testing examples
  'delivery-estimate-stale': {
    description: 'The checkout delivery estimate keeps saying "3-5 business days" after switching to Express',
    article: 'folder-struture-automation-testing',
    caughtBy: 'tests/checkout/delivery-estimate.spec.ts',
  },
  // modular-architecture examples
  'pdf-export-not-pdf': {
    description: 'The Premium PDF export downloads the CSV export renamed to .pdf',
    article: 'modular-architecture',
    caughtBy: 'tests/account/exports.spec.ts',
  },
  // stop-writing-helpers examples
  'role-not-saved': {
    description: 'Save role in the admin users table says "Role updated" but keeps the old role',
    article: 'stop-writing-helpers',
    caughtBy: 'tests/admin/users-table.spec.ts',
  },
  'editor-sees-delete': {
    description: 'Editors see Delete buttons in the users table (the server still refuses the request)',
    article: 'stop-writing-helpers',
    caughtBy: 'tests/auth/roles.spec.ts',
  },
  'editor-locked-out': {
    description: 'Editors get "Access denied" on the users list they are allowed to see',
    article: 'stop-writing-helpers',
    caughtBy: 'tests/auth/roles.spec.ts',
  },
  'delete-same-name-prefix': {
    description: 'Delete in the admin users table also removes every user whose name starts with the same word',
    article: 'stop-writing-helpers',
    caughtBy: 'tests/admin/users-table.spec.ts',
  },
  'users-list-open': {
    description: 'Any logged-in customer can open the admin users list',
    article: 'stop-writing-helpers',
    caughtBy: 'tests/auth/roles.spec.ts',
  },
  'delete-missing-for-inactive': {
    description: 'Inactive users have no Delete button in the admin users table',
    article: 'stop-writing-helpers',
    caughtBy: 'tests/auth/roles.spec.ts',
  },
  'profile-email-is-name': {
    description: "The profile form fills the Email field with the user's name",
    article: 'stop-writing-helpers',
    caughtBy: 'tests/account/profile.spec.ts',
  },
  'expired-card-generic': {
    description: 'An expired card shows the generic "Payment declined" message instead of saying the card has expired',
    article: 'stop-writing-helpers',
    caughtBy: 'tests/checkout/payment-errors.spec.ts',
  },
  // data-driven-testing examples
  'salary-bands-drops-last': {
    description: 'The salary bands table on /careers drops the last band (off-by-one in the render loop)',
    article: 'data-driven-testing',
    caughtBy: 'tests/data-driven/salary-bands.spec.ts',
  },
  // cross-browser-playwright examples
  'deals-no-loading-state': {
    description: 'While deals load, the page says nothing: no "Loading deals…" message, it just looks empty',
    article: 'cross-browser-playwright',
    caughtBy: 'tests/mocking/fulfill.spec.ts',
  },
  'touch-hides-cart': {
    description:
      'A CSS rule for touch screens (pointer: coarse) hides the Cart link: phones lose it, a narrow desktop window never does',
    article: 'cross-browser-playwright',
    caughtBy: 'tests/responsive/mobile-menu.spec.ts',
    // Only a real device preset (touch) matches pointer: coarse; a small viewport alone doesn't
    project: 'mobile-chrome',
  },
  // 3d-view-tool examples
  'loading-overlay-stuck': {
    description: 'The "loading" veil over the deals never goes away after they load, so it swallows every click',
    article: '3d-view-tool',
    caughtBy: 'tests/debugging/overlays.spec.ts',
  },
  // color-and-contrast examples
  'contrast-aa-only': {
    description: 'Product card text is #6b6b6b: 5.2:1 passes AA (1.4.3) but misses AAA (1.4.6, 7:1)',
    article: 'color-and-contrast',
    caughtBy: 'tests/a11y/contrast.spec.ts',
  },
  // emulate-vision-deficiencies examples
  'error-sr-only': {
    description:
      'Registration error messages are visually hidden (screen-reader only): sighted users see just a red border',
    article: 'emulate-vision-deficiencies',
    caughtBy: 'tests/a11y/use-of-color.spec.ts',
  },
  'link-color-only': {
    description: 'Footer links lose their underline: in running text only a slight colour shift marks them (1.4.1)',
    article: 'emulate-vision-deficiencies',
    caughtBy: 'tests/a11y/use-of-color.spec.ts',
  },
  // visualizing-focus-order / tracking-keyboard-focus examples
  'nav-focus-hidden': {
    description: 'The header menu links show no focus outline: a keyboard user tabs through them blind (WCAG 2.4.7)',
    article: 'tracking-keyboard-focus',
    caughtBy: 'tests/a11y/focus.spec.ts',
  },
  'register-tabindex': {
    description: 'tabindex="1" on the Password field: Tab skips it in the registration form (WCAG 2.4.3)',
    article: 'visualizing-focus-order',
    caughtBy: 'tests/a11y/focus-order.spec.ts',
  },
  // progressive-enhancement examples
  'nav-requires-js': {
    description: 'The main menu is hidden until JavaScript shows it: without JS there are no navigation links',
    article: 'progressive-enhancement',
    caughtBy: 'tests/progressive/no-js.spec.ts',
  },
  'register-placeholder-only': {
    description: 'The "Full name" field has an empty label and only a placeholder (axe accepts the placeholder)',
    article: 'progressive-enhancement',
    caughtBy: 'tests/progressive/markup.spec.ts',
  },
  'promo-heading': {
    description: 'The home page promo bar is an <h2>, so the page outline starts before the H1',
    article: 'progressive-enhancement',
    caughtBy: 'tests/progressive/markup.spec.ts',
  },
  // css-xray-debug examples
  'hero-overflow': {
    description: 'The home page hero has a fixed 1400px width from the design mock: the page scrolls sideways',
    article: 'css-xray-debug',
    caughtBy: 'tests/responsive/layout.spec.ts',
  },
  // document-design-mode examples
  'cart-name-no-ellipsis': {
    description: 'Long product names in the cart are cut off mid-letter instead of ending with an ellipsis',
    article: 'document-design-mode',
    caughtBy: 'tests/cart/long-content.spec.ts',
  },
  // visual-regression-playwright examples
  'logo-squashed': {
    description:
      'The header logo is drawn 3px narrower than it is tall: no functional test can see it, screenshots can',
    article: 'visual-regression-playwright',
    caughtBy: 'tests/visual/elements.visual.spec.ts',
    project: 'visual',
    platform: 'linux',
  },
  // mocking-api-playwright examples
  'bearer-ignored': {
    description: 'The API ignores "Authorization: Bearer" session tokens: only the cookie logs an API client in',
    article: 'mocking-api-playwright',
    caughtBy: 'tests/mocking/request-editing.spec.ts',
  },
  'deals-ignore-status': {
    description: 'The deals page never checks the HTTP status: a 500 with a JSON body is rendered as deals',
    article: 'mocking-api-playwright',
    caughtBy: 'tests/mocking/fulfill.spec.ts',
  },
  'deals-404-empty': {
    description: 'A 404 from the deals API is shown as "No deals right now" instead of an error',
    article: 'mocking-api-playwright',
    caughtBy: 'tests/mocking/error-states.spec.ts',
  },
  'graphql-error-leak': {
    description: 'A GraphQL error shows its upstream message in the "Duck of the day" box',
    article: 'mocking-api-playwright',
    caughtBy: 'tests/mocking/graphql.spec.ts',
  },
  'duck-of-day-price-raw': {
    description: 'The "Duck of the day" price skips the money formatting: $99 instead of $99.00',
    article: 'mocking-api-playwright',
    caughtBy: 'tests/mocking/graphql.spec.ts',
  },
  'deals-empty-count': {
    description: 'An empty deals list says "0 deals" instead of "No deals right now"',
    article: 'mocking-api-playwright',
    caughtBy: 'tests/mocking/fulfill.spec.ts',
  },
  'deals-page-size': {
    description: 'The deals page has a hard-coded page size: the 5th deal and later are never shown',
    article: 'mocking-api-playwright',
    caughtBy: 'tests/mocking/fulfill.spec.ts',
  },
  'deals-spinner-stuck': {
    description: 'A network failure leaves "Loading deals…" on screen forever; only HTTP errors stop it',
    article: 'mocking-api-playwright',
    caughtBy: 'tests/mocking/error-states.spec.ts',
  },
  'retry-button-dead': {
    description: 'The "Try again" button on the deals error does nothing',
    article: 'mocking-api-playwright',
    caughtBy: 'tests/mocking/error-states.spec.ts',
  },
  'deals-api-renamed': {
    description:
      'The deals API renames `was` to `previousPrice`: mocked UI tests stay green, the real page shows "Something went wrong"',
    article: 'mocking-api-playwright',
    caughtBy: 'tests/api/deals.api.spec.ts',
  },
  'offline-shown-as-error': {
    description: 'Going offline shows the generic "Something went wrong" error instead of the offline banner',
    article: 'mocking-api-playwright',
    caughtBy: 'tests/mocking/offline.spec.ts',
  },
  // flaky-tests-and-timeouts examples
  'order-stays-pending': {
    description: 'A paid order stays "pending": the confirmation page shows, but the order is never confirmed',
    article: 'flaky-tests-and-timeouts',
    caughtBy: 'tests/flaky/toast-vs-system-state.spec.ts',
  },
  'export-file-early': {
    description: 'The export file downloads while the job is still running (an empty, partial export)',
    article: 'flaky-tests-and-timeouts',
    caughtBy: 'tests/flaky/toast-vs-system-state.spec.ts',
  },
  'export-stuck': {
    description: 'Export jobs are never picked up: they stay "processing" forever',
    article: 'flaky-tests-and-timeouts',
    caughtBy: 'tests/flaky/poll-job.spec.ts',
  },
  // law-of-assertions examples
  'checkout-sends-price': {
    description: 'Checkout sends a unit price with every item: the client tells the server what to charge',
    article: 'law-of-assertions',
    caughtBy: 'tests/checkout/payload-and-analytics.spec.ts',
  },
  'analytics-double-purchase': {
    description: 'The order page sends the purchase analytics event twice, so revenue is counted double',
    article: 'law-of-assertions',
    caughtBy: 'tests/checkout/payload-and-analytics.spec.ts',
  },
  // missing-alt-text examples
  'deal-photo-unnamed': {
    description: 'Deal photos (rendered by JavaScript) have no alt at all: screen readers read out the file name',
    article: 'missing-alt-text',
    caughtBy: 'tests/a11y/images.spec.ts',
  },
  // mastering-locators examples
  'product-photo-mismatch': {
    description: "The product page shows the next product's photo under this product's alt text",
    article: 'mastering-locators',
    caughtBy: 'tests/product/product-page.spec.ts',
  },
  // ninja-debugging examples
  'deals-double-load': {
    description: 'The deals page requests /api/deals twice on every load',
    article: 'ninja-debugging',
    caughtBy: 'tests/debugging/network-log.spec.ts',
  },
  // simulating-geolocations examples
  'geo-delivery-default': {
    description: 'The store finder promises 2-3 day delivery wherever the shopper is, even in Tokyo',
    article: 'simulating-geolocations',
    caughtBy: 'tests/geo/delivery.spec.ts',
  },
  'geo-unavailable-ignored': {
    description:
      'When the position is unavailable (not denied), the store finder says "Finding your location…" forever',
    article: 'simulating-geolocations',
    caughtBy: 'tests/geo/pickup.spec.ts',
  },
  'geo-denial-remembered': {
    description: 'After one denial the store finder never asks again, even once location access is granted',
    article: 'simulating-geolocations',
    caughtBy: 'tests/geo/pickup.spec.ts',
  },
} as const

export type BugId = keyof typeof BUGS

export function parseBugs(value = ''): Set<BugId> {
  const ids = value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  const unknown = ids.filter((id) => !(id in BUGS))
  if (unknown.length) {
    throw new Error(`Unknown bug(s): ${unknown.join(', ')}. Known: ${Object.keys(BUGS).join(', ')}`)
  }
  return new Set(ids as BugId[])
}

export const bugs = parseBugs(process.env.BUGS)

// HIDE_BUGS=1 is for blind testing (e.g. benchmarking QA agents): no page or API names the bugs that are on.
// The browser then gets tokens instead of names, salted per process; public/bug-flags.js checks them the same way.
export const hideBugs = process.env.HIDE_BUGS === '1'
const salt = hideBugs ? randomUUID() : ''

export function fnv1a(text: string) {
  let hash = 0x811c9dc5
  for (const char of text) hash = Math.imul(hash ^ char.codePointAt(0)!, 0x01000193) >>> 0
  return hash.toString(36)
}

export const clientBugs = (ids: Iterable<BugId>) => ({
  salt,
  bugs: [...ids].map((id) => (salt ? fnv1a(salt + id) : id)),
})
