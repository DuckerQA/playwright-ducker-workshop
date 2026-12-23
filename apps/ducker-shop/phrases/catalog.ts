import { plural, type ClientPhraseBook, type PhraseBook } from '../i18n.ts'

// Home page, product page, cart and wishlist. Product names stay English in every language (tests use them).
export const catalogPhrases = {
  // --- Home ---
  'Free standard shipping on orders from $50': {
    de: 'Kostenloser Standardversand für Bestellungen ab $50',
    es: 'Envío estándar gratis en pedidos desde $50',
    pl: 'Darmowa dostawa standardowa przy zamówieniach od $50',
  },
  'Hand-picked for QA engineers': {
    de: 'Handverlesen für QA-Engineers',
    es: 'Seleccionados a mano para ingenieros de QA',
    pl: 'Wyselekcjonowane dla inżynierów QA',
  },
  'Explain the bug to a duck before you explain it to the team. Every duck ships with a free rubber-duck debugging session.':
    {
      de: 'Erklär den Bug erst der Ente, dann dem Team. Zu jeder Ente gibt es eine Gratis-Session Rubber-Duck-Debugging.',
      es: 'Explícale el bug a un pato antes de explicárselo al equipo. Cada pato incluye una sesión gratis de depuración con patito de goma.',
      pl: 'Najpierw wytłumacz buga kaczce, dopiero potem zespołowi. Do każdej kaczki dorzucamy gratis sesję debugowania z gumową kaczką.',
    },
  'Free standard shipping from $50': {
    de: 'Kostenloser Standardversand ab $50',
    es: 'Envío estándar gratis desde $50',
    pl: 'Darmowa dostawa standardowa od $50',
  },
  'Delivery in 1 to 30 days, you pick the date': {
    de: 'Lieferung in 1 bis 30 Tagen, den Tag bestimmst du',
    es: 'Entrega en 1 a 30 días, tú eliges la fecha',
    pl: 'Dostawa w ciągu 1-30 dni, datę wybierasz ty',
  },
  'Sandbox cards for testing checkout': {
    de: 'Sandbox-Karten zum Testen des Checkouts',
    es: 'Tarjetas de sandbox para probar el pago',
    pl: 'Karty testowe do sprawdzenia płatności',
  },
  // The round QA stamp in the hero fits about 7 letters, hence the short words
  Passed: { de: 'Geprüft', es: 'Apto', pl: 'Zdane' },
  'No. {n}': { de: 'Nr. {n}', es: 'N.º {n}', pl: 'Nr {n}' },
  'The flock': { de: 'Die Schar', es: 'La bandada', pl: 'Stado' },
  '{n} ducks, all tested': {
    de: '{n} Enten, alle getestet',
    es: '{n} patos, todos probados',
    pl: ({ n }) =>
      plural('pl', Number(n), {
        one: '{n} kaczka, przetestowana',
        few: '{n} kaczki, wszystkie przetestowane',
        other: '{n} kaczek, wszystkie przetestowane',
      }),
  },
  New: { de: 'Neu', es: 'Nuevo', pl: 'Nowość' },
  'Quick view': { de: 'Schnellansicht', es: 'Vista rápida', pl: 'Szybki podgląd' },
  Close: { de: 'Schließen', es: 'Cerrar', pl: 'Zamknij' },

  // Product descriptions from data.ts (home page, quick view, product page)
  'The original rubber duck.': {
    de: 'Die Original-Quietscheente.',
    es: 'El patito de goma original.',
    pl: 'Oryginalna gumowa kaczka.',
  },
  'Listens while you explain the bug.': {
    de: 'Hört zu, während du den Bug erklärst.',
    es: 'Te escucha mientras explicas el bug.',
    pl: 'Słucha, kiedy tłumaczysz buga.',
  },
  'Sails through flaky pipelines.': {
    de: 'Segelt souverän durch flaky Pipelines.',
    es: 'Navega tranquilo por pipelines inestables.',
    pl: "Żegluje przez niestabilne pipeline'y.",
  },
  'Tested in zero gravity.': {
    de: 'In der Schwerelosigkeit getestet.',
    es: 'Probado en gravedad cero.',
    pl: 'Przetestowana w stanie nieważkości.',
  },
  'Passes on Tuesdays. Fails when you watch.': {
    de: 'Läuft dienstags durch. Schlägt fehl, sobald du hinschaust.',
    es: 'Pasa los martes. Falla cuando miras.',
    pl: 'Przechodzi we wtorki. Wywala się, kiedy patrzysz.',
  },
  'Ships Friday at 4:59 pm.': {
    de: 'Geht freitags um 16:59 live.',
    es: 'Sale a producción el viernes a las 16:59.',
    pl: 'Wjeżdża na produkcję w piątek o 16:59.',
  },

  // --- Cart ---
  'Your cart': { de: 'Dein Warenkorb', es: 'Tu carrito', pl: 'Twój koszyk' },
  'Your cart is empty.': {
    de: 'Dein Warenkorb ist leer.',
    es: 'Tu carrito está vacío.',
    pl: 'Twój koszyk jest pusty.',
  },
  'Cart items': { de: 'Artikel im Warenkorb', es: 'Artículos del carrito', pl: 'Produkty w koszyku' },
  Product: { de: 'Produkt', es: 'Producto', pl: 'Produkt' },
  Quantity: { de: 'Menge', es: 'Cantidad', pl: 'Ilość' },
  Subtotal: { de: 'Zwischensumme', es: 'Subtotal', pl: 'Wartość produktów' },
  Total: { de: 'Gesamt', es: 'Total', pl: 'Razem' },
  'Proceed to checkout': { de: 'Zur Kasse', es: 'Finalizar compra', pl: 'Przejdź do kasy' },

  // --- Wishlist ---
  Wishlist: { de: 'Wunschliste', es: 'Lista de deseos', pl: 'Lista życzeń' },
  'Your wishlist': { de: 'Deine Wunschliste', es: 'Tu lista de deseos', pl: 'Twoja lista życzeń' },
  'Saved on this device only. Logging out clears it.': {
    de: 'Nur auf diesem Gerät gespeichert. Beim Abmelden ist sie weg.',
    es: 'Solo se guarda en este dispositivo. Al cerrar sesión, se borra.',
    pl: 'Zapisana tylko na tym urządzeniu. Po wylogowaniu znika.',
  },
  'Saved ducks': { de: 'Gespeicherte Enten', es: 'Patos guardados', pl: 'Zapisane kaczki' },
  'The wishlist needs JavaScript. See {link}.': {
    de: 'Die Wunschliste braucht JavaScript. Sieh dir {link} an.',
    es: 'La lista de deseos necesita JavaScript. Echa un vistazo a {link}.',
    pl: 'Lista życzeń wymaga JavaScriptu. Zobacz {link}.',
  },
  'all products': { de: 'alle Produkte', es: 'todos los productos', pl: 'wszystkie produkty' },

  // --- Product page ---
  Breadcrumb: { de: 'Brotkrümelnavigation', es: 'Ruta de navegación', pl: 'Ścieżka nawigacji' },
  // Same text as the deals book (the deals page shows stock too), so both pages say it the same way
  'In stock': { de: 'Auf Lager', es: 'En stock', pl: 'Dostępne' },
  'Only {n} left': { de: 'Nur noch {n} da', es: 'Últimas unidades: {n}', pl: 'Zostało tylko: {n}' },
  Perks: { de: 'Vorteile', es: 'Ventajas', pl: 'Korzyści' },
  'Free standard shipping from {amount}': {
    de: 'Kostenloser Standardversand ab {amount}',
    es: 'Envío estándar gratis desde {amount}',
    pl: 'Darmowa dostawa standardowa od {amount}',
  },
  'Pick up at a duck point': {
    de: 'An einem Entenpunkt abholen',
    es: 'Recógelo en un punto pato',
    pl: 'Odbierz w kaczym punkcie',
  },
  '{percent}% off with code {code}': {
    de: '{percent} % Rabatt mit dem Code {code}',
    es: '{percent} % de descuento con el código {code}',
    pl: '{percent}% zniżki z kodem {code}',
  },
  '{average} out of 5': { de: '{average} von 5', es: '{average} de 5', pl: '{average} na 5' },
  '{n} review': { de: '{n} Bewertung', es: '{n} reseña', pl: '{n} opinia' },
  '{n} reviews': {
    de: '{n} Bewertungen',
    es: '{n} reseñas',
    pl: ({ n }) => plural('pl', Number(n), { few: '{n} opinie', other: '{n} opinii' }),
  },
  'No reviews yet': { de: 'Noch keine Bewertungen', es: 'Aún no hay reseñas', pl: 'Brak opinii' },
  'Save to wishlist': {
    de: 'Auf die Wunschliste',
    es: 'Guardar en la lista de deseos',
    pl: 'Dodaj do listy życzeń',
  },
  'Added {n} × {name} to your cart': {
    de: '{n} × {name} in den Warenkorb gelegt',
    es: 'Añadido al carrito: {n} × {name}',
    pl: 'Dodano do koszyka: {n} × {name}',
  },
  Reviews: { de: 'Bewertungen', es: 'Reseñas', pl: 'Opinie' },
  'No reviews yet. Be the first.': {
    de: 'Noch keine Bewertungen. Schreib die erste!',
    es: 'Aún no hay reseñas. Escribe la primera.',
    pl: 'Nie ma jeszcze opinii. Napisz pierwszą!',
  },
  'Write a review': { de: 'Bewertung schreiben', es: 'Escribe una reseña', pl: 'Napisz opinię' },
  '{start}Log in{end} to write a review.': {
    de: '{start}Melde dich an{end}, um eine Bewertung zu schreiben.',
    es: '{start}Inicia sesión{end} para escribir una reseña.',
    pl: '{start}Zaloguj się{end}, żeby napisać opinię.',
  },
  'Rated {rating} out of 5': {
    de: 'Bewertet mit {rating} von 5',
    es: 'Valoración: {rating} de 5',
    pl: 'Ocena: {rating} na 5',
  },
  // Rating, Your review and the two validation messages are also in the account book (form error labels)
  Rating: { de: 'Bewertung', es: 'Valoración', pl: 'Ocena' },
  '{n} star': { de: '{n} Stern', es: '{n} estrella', pl: '{n} gwiazdka' },
  '{n} stars': {
    de: '{n} Sterne',
    es: '{n} estrellas',
    pl: ({ n }) => plural('pl', Number(n), { few: '{n} gwiazdki', other: '{n} gwiazdek' }),
  },
  'Your review': { de: 'Deine Bewertung', es: 'Tu reseña', pl: 'Twoja opinia' },
  'Post review': { de: 'Bewertung abschicken', es: 'Publicar reseña', pl: 'Opublikuj opinię' },
  'Product not found': { de: 'Produkt nicht gefunden', es: 'Producto no encontrado', pl: 'Nie znaleziono produktu' },
  'This duck has flown away.': {
    de: 'Diese Ente ist ausgeflogen.',
    es: 'Este pato ha echado a volar.',
    pl: 'Ta kaczka odleciała.',
  },
  // Review validation (validateReview in store.ts)
  'Pick 1 to 5 stars': { de: 'Wähle 1 bis 5 Sterne', es: 'Elige de 1 a 5 estrellas', pl: 'Wybierz od 1 do 5 gwiazdek' },
  'Must be 3 to 500 characters': {
    de: 'Muss 3 bis 500 Zeichen lang sein',
    es: 'Debe tener entre 3 y 500 caracteres',
    pl: 'Musi mieć od 3 do 500 znaków',
  },

  // Product stories from data.ts
  'The duck that started it all. Put it next to your keyboard and explain the bug out loud, line by line.': {
    de: 'Die Ente, mit der alles anfing. Stell sie neben die Tastatur und erklär ihr den Bug laut, Zeile für Zeile.',
    es: 'El pato con el que empezó todo. Ponlo junto al teclado y explícale el bug en voz alta, línea a línea.',
    pl: 'Kaczka, od której wszystko się zaczęło. Postaw ją obok klawiatury i tłumacz jej buga na głos, linijka po linijce.',
  },
  'Trained on thousands of stack traces. Nods at the right moments and never says "works on my machine".': {
    de: 'Trainiert mit Tausenden Stacktraces. Nickt an den richtigen Stellen und sagt nie „Bei mir läuft’s“.',
    es: 'Entrenado con miles de stack traces. Asiente en el momento justo y nunca dice "en mi máquina funciona".',
    pl: 'Wytrenowana na tysiącach stack trace’ów. Kiwa głową we właściwych momentach i nigdy nie mówi „u mnie działa”.',
  },
  'Has seen pipelines sink. Keeps a patch over the eye that looked at the logs for too long.': {
    de: 'Hat schon Pipelines untergehen sehen. Trägt eine Klappe über dem Auge, das zu lange in die Logs gestarrt hat.',
    es: 'Ha visto hundirse pipelines. Lleva un parche en el ojo que se pasó demasiado tiempo mirando los logs.',
    pl: 'Niejeden pipeline widziała na dnie. Nosi opaskę na oku, które za długo gapiło się w logi.',
  },
  'Certified in zero gravity, where every test is flaky and nobody can hear you scream.': {
    de: 'Zertifiziert in der Schwerelosigkeit, wo jeder Test flaky ist und niemand dich schreien hört.',
    es: 'Certificado en gravedad cero, donde todos los tests son inestables y nadie puede oír tus gritos.',
    pl: 'Certyfikowana w stanie nieważkości, gdzie każdy test jest niestabilny i nikt nie usłyszy twojego krzyku.',
  },
  'Passes when you watch, fails when you blink. Comes with a retry policy and a lot of excuses.': {
    de: 'Läuft durch, wenn du hinschaust, und fällt um, sobald du blinzelst. Mit Retry-Policy und jeder Menge Ausreden.',
    es: 'Pasa cuando miras, falla cuando parpadeas. Viene con política de reintentos y un montón de excusas.',
    pl: 'Przechodzi, kiedy patrzysz, pada, kiedy mrugniesz. W zestawie polityka retry i cała masa wymówek.',
  },
  'Merged on Friday at 4:59 pm, straight to production. Bring snacks, you are on call.': {
    de: 'Freitag um 16:59 gemergt, direkt in Produktion. Bring Snacks mit, du hast Bereitschaft.',
    es: 'Mergeado el viernes a las 16:59, directo a producción. Trae algo de picar, estás de guardia.',
    pl: 'Zmergowana w piątek o 16:59, prosto na produkcję. Weź przekąski, masz dyżur.',
  },

  // Product specs from data.ts: labels, then values
  Material: { de: 'Material', es: 'Material', pl: 'Materiał' },
  Height: { de: 'Höhe', es: 'Altura', pl: 'Wysokość' },
  Squeak: { de: 'Quietschen', es: 'Chillido', pl: 'Pisk' },
  Floats: { de: 'Schwimmt', es: 'Flota', pl: 'Pływa' },
  'Natural rubber': { de: 'Naturkautschuk', es: 'Caucho natural', pl: 'Kauczuk naturalny' },
  'Space-grade rubber': {
    de: 'Weltraumtauglicher Kautschuk',
    es: 'Caucho de grado espacial',
    pl: 'Kauczuk klasy kosmicznej',
  },
  Reliable: { de: 'Zuverlässig', es: 'Fiable', pl: 'Niezawodny' },
  'On breakpoint': { de: 'Am Breakpoint', es: 'En cada breakpoint', pl: 'Na breakpoincie' },
  Arr: { de: 'Arrr', es: 'Arrr', pl: 'Arrr' },
  Muffled: { de: 'Gedämpft', es: 'Amortiguado', pl: 'Stłumiony' },
  Intermittent: { de: 'Sporadisch', es: 'Intermitente', pl: 'Sporadyczny' },
  Urgent: { de: 'Dringend', es: 'Urgente', pl: 'Pilny' },
  Yes: { de: 'Ja', es: 'Sí', pl: 'Tak' },
  Mostly: { de: 'Meistens', es: 'Casi siempre', pl: 'Przeważnie' },
  'In space': { de: 'Im Weltall', es: 'En el espacio', pl: 'W kosmosie' },
  Sometimes: { de: 'Manchmal', es: 'A veces', pl: 'Czasami' },
  'For now': { de: 'Vorerst', es: 'De momento', pl: 'Na razie' },

  // Seeded reviews from data.ts (reviews people post stay as written)
  'Found a race condition just by explaining it to this duck.': {
    de: 'Hab eine Race Condition gefunden, nur weil ich sie dieser Ente erklärt habe.',
    es: 'Encontré una race condition solo con explicársela a este pato.',
    pl: 'Znalazłam race condition, po prostu tłumacząc kod tej kaczce.',
  },
  'Listens well. Never interrupts. Better than most standups.': {
    de: 'Hört gut zu. Unterbricht nie. Besser als die meisten Stand-ups.',
    es: 'Escucha bien. Nunca interrumpe. Mejor que la mayoría de las dailies.',
    pl: 'Dobrze słucha. Nigdy nie przerywa. Lepsza niż większość standupów.',
  },
  'Fixed a flaky test in ten minutes. The duck did nothing. Five stars.': {
    de: 'Flaky Test in zehn Minuten gefixt. Die Ente hat nichts gemacht. Fünf Sterne.',
    es: 'Arreglé un test inestable en diez minutos. El pato no hizo nada. Cinco estrellas.',
    pl: 'Naprawiłam niestabilny test w dziesięć minut. Kaczka nic nie zrobiła. Pięć gwiazdek.',
  },
  'Sank in the bath on the first run, floated on the retry.': {
    de: 'Beim ersten Lauf in der Wanne untergegangen, beim Retry geschwommen.',
    es: 'Se hundió en la bañera en la primera ejecución y flotó en el reintento.',
    pl: 'Za pierwszym podejściem poszła na dno wanny, przy retry pływała.',
  },
  'Arrived on Tuesday. Gone on Wednesday. Back on Friday.': {
    de: 'Am Dienstag angekommen. Am Mittwoch weg. Am Freitag wieder da.',
    es: 'Llegó el martes. Desapareció el miércoles. Volvió el viernes.',
    pl: 'Przyszła we wtorek. Zniknęła w środę. Wróciła w piątek.',
  },
} satisfies PhraseBook

// Shown by scripts in public/ (window.tr from public/i18n.js): plain text with {placeholders}
export const clientCatalogPhrases = {
  // The /api/promo offer: the API answers in English, promo.js translates it on display
  'Today only: a free rubber-duck sticker with every order': {
    de: 'Nur heute: ein Quietscheenten-Sticker gratis zu jeder Bestellung',
    es: 'Solo hoy: una pegatina de patito de goma gratis con cada pedido',
    pl: 'Tylko dziś: naklejka z gumową kaczką gratis do każdego zamówienia',
  },
  // Wishlist count. wishlist.js picks the key with Intl.PluralRules; "few" only happens in Polish (2-4, 22-24...)
  '{n} saved duck': { de: '{n} gespeicherte Ente', es: '{n} pato guardado', pl: '{n} zapisana kaczka' },
  '{n} saved ducks': { de: '{n} gespeicherte Enten', es: '{n} patos guardados', pl: '{n} zapisanych kaczek' },
  '{n} saved ducks (few)': { de: '{n} gespeicherte Enten', es: '{n} patos guardados', pl: '{n} zapisane kaczki' },
  'Your wishlist is empty': {
    de: 'Deine Wunschliste ist leer',
    es: 'Tu lista de deseos está vacía',
    pl: 'Twoja lista życzeń jest pusta',
  },
} satisfies ClientPhraseBook
