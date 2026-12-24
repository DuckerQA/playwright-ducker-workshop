import type { ClientPhraseBook, PhraseBook } from '../i18n.ts'

// Shown both by the pages and by checkout.js (which gets them from the API or data.ts as English text)
const checkoutMessages = {
  '3-5 business days': { de: '3-5 Werktage', es: '3-5 días laborables', pl: '3-5 dni roboczych' },
  'Next day delivery': {
    de: 'Lieferung am nächsten Tag',
    es: 'Entrega al día siguiente',
    pl: 'Dostawa następnego dnia',
  },
  'Your card has expired. Please use a different card.': {
    de: 'Deine Karte ist abgelaufen. Bitte nimm eine andere Karte.',
    es: 'Tu tarjeta ha caducado. Usa otra tarjeta.',
    pl: 'Twoja karta straciła ważność. Użyj innej karty.',
  },
  'Payment declined. Please use a different card.': {
    de: 'Zahlung abgelehnt. Bitte nimm eine andere Karte.',
    es: 'Pago rechazado. Usa otra tarjeta.',
    pl: 'Płatność odrzucona. Użyj innej karty.',
  },
  'Please fix the following:': {
    de: 'Bitte korrigiere Folgendes:',
    es: 'Corrige lo siguiente:',
    pl: 'Popraw poniższe błędy:',
  },
  // The order validator's messages (store.ts placeOrder)
  'At least one item is required': {
    de: 'Leg mindestens einen Artikel in den Warenkorb',
    es: 'Hace falta al menos un artículo',
    pl: 'Dodaj co najmniej jeden produkt',
  },
  'Unknown product': { de: 'Unbekanntes Produkt', es: 'Producto desconocido', pl: 'Nieznany produkt' },
  'Must be a whole number from 1 to 99': {
    de: 'Muss eine ganze Zahl von 1 bis 99 sein',
    es: 'Debe ser un número entero del 1 al 99',
    pl: 'Podaj liczbę całkowitą od 1 do 99',
  },
  'Must be standard or express': {
    de: 'Wähle Standard oder Express',
    es: 'Elige estándar o exprés',
    pl: 'Wybierz dostawę standardową lub ekspresową',
  },
  'Must be between tomorrow and 30 days from now': {
    de: 'Muss zwischen morgen und in 30 Tagen liegen',
    es: 'Elige una fecha entre mañana y dentro de 30 días',
    pl: 'Wybierz datę od jutra do 30 dni od dziś',
  },
  'Is required': { de: 'Pflichtfeld', es: 'Campo obligatorio', pl: 'Pole wymagane' },
  'Unknown code': { de: 'Unbekannter Code', es: 'Código desconocido', pl: 'Nieznany kod' },
  'Must have 16 digits': { de: 'Muss 16 Ziffern haben', es: 'Debe tener 16 dígitos', pl: 'Musi mieć 16 cyfr' },
  'Only USD is supported': { de: 'Nur USD möglich', es: 'Solo aceptamos USD', pl: 'Obsługujemy tylko USD' },
} satisfies ClientPhraseBook

// Log in, register, account, profile, cart and checkout, plus the validation messages their forms show
export const accountPhrases = {
  ...checkoutMessages,

  // --- Log in and 2FA ---
  'Log in': { de: 'Anmelden', es: 'Iniciar sesión', pl: 'Zaloguj się' },
  Email: { de: 'E-Mail', es: 'Correo electrónico', pl: 'E-mail' },
  Password: { de: 'Passwort', es: 'Contraseña', pl: 'Hasło' },
  'Invalid email or password': {
    de: 'E-Mail oder Passwort falsch',
    es: 'Correo o contraseña incorrectos',
    pl: 'Nieprawidłowy e-mail lub hasło',
  },
  'Your session has expired. Please log in again.': {
    de: 'Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.',
    es: 'Tu sesión ha caducado. Vuelve a iniciar sesión.',
    pl: 'Twoja sesja wygasła. Zaloguj się ponownie.',
  },
  'Two-factor authentication': {
    de: 'Zwei-Faktor-Authentifizierung',
    es: 'Verificación en dos pasos',
    pl: 'Weryfikacja dwuetapowa',
  },
  'Enter the 6-digit code from your authenticator app.': {
    de: 'Gib den 6-stelligen Code aus deiner Authenticator-App ein.',
    es: 'Introduce el código de 6 dígitos de tu app de autenticación.',
    pl: 'Wpisz 6-cyfrowy kod z aplikacji uwierzytelniającej.',
  },
  'Verification code': { de: 'Bestätigungscode', es: 'Código de verificación', pl: 'Kod weryfikacyjny' },
  'Enter code': { de: 'Code eingeben', es: 'Introduce el código', pl: 'Wpisz kod' },
  Verify: { de: 'Bestätigen', es: 'Verificar', pl: 'Zweryfikuj' },
  'Invalid verification code': {
    de: 'Ungültiger Bestätigungscode',
    es: 'Código de verificación incorrecto',
    pl: 'Nieprawidłowy kod weryfikacyjny',
  },
  'Access denied': { de: 'Zugriff verweigert', es: 'Acceso denegado', pl: 'Brak dostępu' },
  "You don't have access to this page.": {
    de: 'Du hast keinen Zugriff auf diese Seite.',
    es: 'No tienes acceso a esta página.',
    pl: 'Nie masz dostępu do tej strony.',
  },

  // --- Register ---
  'Create account': { de: 'Konto erstellen', es: 'Crear cuenta', pl: 'Załóż konto' },
  'Full name': { de: 'Vollständiger Name', es: 'Nombre completo', pl: 'Imię i nazwisko' },
  'Must be a valid email address': {
    de: 'Gib eine gültige E-Mail-Adresse ein',
    es: 'Introduce un correo electrónico válido',
    pl: 'Podaj poprawny adres e-mail',
  },
  'Must have at least 8 characters': {
    de: 'Mindestens 8 Zeichen',
    es: 'Mínimo 8 caracteres',
    pl: 'Minimum 8 znaków',
  },
  'An account with this email already exists': {
    de: 'Mit dieser E-Mail-Adresse gibt es schon ein Konto',
    es: 'Ya existe una cuenta con este correo',
    pl: 'Konto z tym adresem e-mail już istnieje',
  },
  Welcome: { de: 'Willkommen', es: 'Te damos la bienvenida', pl: 'Witaj' },
  'Welcome, {name}': {
    de: 'Willkommen, {name}',
    es: 'Te damos la bienvenida, {name}',
    pl: 'Witaj, {name}',
  },
  'Start shopping': { de: 'Jetzt shoppen', es: 'Empieza a comprar', pl: 'Zacznij zakupy' },

  // --- Account and orders ---
  Account: { de: 'Konto', es: 'Cuenta', pl: 'Konto' },
  'Hello, {name}': { de: 'Hallo, {name}', es: 'Hola, {name}', pl: 'Cześć, {name}' },
  Role: { de: 'Rolle', es: 'Rol', pl: 'Rola' },
  Plan: { de: 'Tarif', es: 'Plan', pl: 'Plan' },
  // Stored role and plan values: the data stays English, the page shows these
  user: { de: 'Kunde', es: 'cliente', pl: 'klient' },
  editor: { de: 'Redakteur', es: 'editor', pl: 'redaktor' },
  admin: { de: 'Admin', es: 'admin', pl: 'admin' },
  free: { de: 'Free', es: 'gratuito', pl: 'darmowy' },
  premium: { de: 'Premium', es: 'premium', pl: 'premium' },
  Dashboard: { de: 'Übersicht', es: 'Panel', pl: 'Panel' },
  Orders: { de: 'Bestellungen', es: 'Pedidos', pl: 'Zamówienia' },
  'Total spent': { de: 'Insgesamt ausgegeben', es: 'Total gastado', pl: 'Łącznie wydano' },
  'Member since': { de: 'Dabei seit', es: 'Con nosotros desde', pl: 'Z nami od' },
  'Your orders': { de: 'Deine Bestellungen', es: 'Tus pedidos', pl: 'Twoje zamówienia' },
  Order: { de: 'Bestellung', es: 'Pedido', pl: 'Zamówienie' },
  Date: { de: 'Datum', es: 'Fecha', pl: 'Data' },
  Total: { de: 'Gesamt', es: 'Total', pl: 'Razem' },
  'No orders yet.': {
    de: 'Noch keine Bestellungen.',
    es: 'Todavía no tienes pedidos.',
    pl: 'Nie masz jeszcze zamówień.',
  },
  'Order confirmed': { de: 'Bestellung bestätigt', es: 'Pedido confirmado', pl: 'Zamówienie potwierdzone' },
  'Order number': { de: 'Bestellnummer', es: 'Número de pedido', pl: 'Numer zamówienia' },
  'Delivery date': { de: 'Lieferdatum', es: 'Fecha de entrega', pl: 'Data dostawy' },
  'Order not found': { de: 'Bestellung nicht gefunden', es: 'Pedido no encontrado', pl: 'Nie znaleziono zamówienia' },
  'We could not find that order.': {
    de: 'Diese Bestellung konnten wir nicht finden.',
    es: 'No encontramos ese pedido.',
    pl: 'Nie możemy znaleźć tego zamówienia.',
  },

  // --- Profile ---
  'Your profile': { de: 'Dein Profil', es: 'Tu perfil', pl: 'Twój profil' },
  'Profile saved': { de: 'Profil gespeichert', es: 'Perfil guardado', pl: 'Profil zapisany' },
  'Display name is required': {
    de: 'Gib einen Anzeigenamen ein',
    es: 'El nombre visible es obligatorio',
    pl: 'Podaj nazwę wyświetlaną',
  },
  'Role: {role}': { de: 'Rolle: {role}', es: 'Rol: {role}', pl: 'Rola: {role}' },
  'Contact support to change your email.': {
    de: 'Deine E-Mail-Adresse kann nur der Support ändern.',
    es: 'Para cambiar tu correo, escribe a soporte.',
    pl: 'Adres e-mail zmienisz tylko przez support.',
  },
  'Display name': { de: 'Anzeigename', es: 'Nombre visible', pl: 'Nazwa wyświetlana' },
  'Save profile': { de: 'Profil speichern', es: 'Guardar perfil', pl: 'Zapisz profil' },

  // --- Cart and checkout ---
  'Invalid quantity': { de: 'Ungültige Menge', es: 'Cantidad no válida', pl: 'Nieprawidłowa ilość' },
  'Pick a quantity from 1 to 99.': {
    de: 'Wähle eine Menge von 1 bis 99.',
    es: 'Elige una cantidad del 1 al 99.',
    pl: 'Wybierz ilość od 1 do 99.',
  },
  Checkout: { de: 'Kasse', es: 'Finalizar compra', pl: 'Kasa' },
  'Your cart is empty. {link}.': {
    de: 'Dein Warenkorb ist leer. {link}.',
    es: 'Tu carrito está vacío. {link}.',
    pl: 'Twój koszyk jest pusty. {link}.',
  },
  'Find a duck': { de: 'Such dir eine Ente aus', es: 'Busca un pato', pl: 'Znajdź kaczkę' },
  'Order summary': { de: 'Bestellübersicht', es: 'Resumen del pedido', pl: 'Podsumowanie zamówienia' },
  Subtotal: { de: 'Zwischensumme', es: 'Subtotal', pl: 'Wartość produktów' },
  'Shipping and discounts are calculated when you place the order. Standard shipping is free from $50.': {
    de: 'Versand und Rabatte berechnen wir, wenn du bestellst. Standardversand ist ab $50 kostenlos.',
    es: 'El envío y los descuentos se calculan al hacer el pedido. El envío estándar es gratis a partir de $50.',
    pl: 'Dostawę i rabaty policzymy przy składaniu zamówienia. Dostawa standardowa jest darmowa od $50.',
  },
  Address: { de: 'Adresse', es: 'Dirección', pl: 'Adres' },
  'Shipping method': { de: 'Versandart', es: 'Método de envío', pl: 'Sposób dostawy' },
  Standard: { de: 'Standard', es: 'Estándar', pl: 'Standardowa' },
  Express: { de: 'Express', es: 'Exprés', pl: 'Ekspresowa' },
  'Estimated delivery:': {
    de: 'Voraussichtliche Lieferung:',
    es: 'Entrega estimada:',
    pl: 'Przewidywana dostawa:',
  },
  'Discount code': { de: 'Rabattcode', es: 'Código de descuento', pl: 'Kod rabatowy' },
  'Card number': { de: 'Kartennummer', es: 'Número de tarjeta', pl: 'Numer karty' },
  // The wording German law asks of a checkout button (Buttonlösung), so it reads like a real shop
  'Place order': { de: 'Zahlungspflichtig bestellen', es: 'Realizar pedido', pl: 'Zamawiam i płacę' },
  'Please enable JavaScript': { de: 'Bitte aktiviere JavaScript', es: 'Activa JavaScript', pl: 'Włącz JavaScript' },
  'Checkout needs JavaScript.': {
    de: 'Ohne JavaScript geht die Kasse nicht.',
    es: 'Para finalizar la compra hace falta JavaScript.',
    pl: 'Bez JavaScriptu nie złożysz zamówienia.',
  },
  "You're offline": { de: 'Du bist offline', es: 'Estás sin conexión', pl: 'Jesteś offline' },
  'This page needs a connection. Your cart is safe, try again in a moment.': {
    de: 'Diese Seite braucht eine Verbindung. Dein Warenkorb ist sicher, versuch es gleich noch mal.',
    es: 'Esta página necesita conexión. Tu carrito está a salvo, inténtalo de nuevo en un momento.',
    pl: 'Ta strona potrzebuje internetu. Twój koszyk jest bezpieczny, spróbuj za chwilę.',
  },

  // --- Admin messages sent by routes/pages.ts ---
  'User not found': { de: 'Benutzer nicht gefunden', es: 'Usuario no encontrado', pl: 'Nie znaleziono użytkownika' },
  'No user with that id.': {
    de: 'Keinen Benutzer mit dieser ID gefunden.',
    es: 'No hay ningún usuario con ese ID.',
    pl: 'Nie ma użytkownika o takim ID.',
  },
  'User deleted': { de: 'Benutzer gelöscht', es: 'Usuario eliminado', pl: 'Użytkownik usunięty' },
  'Role updated for {email}': {
    de: 'Rolle für {email} aktualisiert',
    es: 'Rol actualizado para {email}',
    pl: 'Zmieniono rolę użytkownika {email}',
  },

  // --- Form error summary (fieldErrors): the labels it adds ---
  Cart: { de: 'Warenkorb', es: 'Carrito', pl: 'Koszyk' },
  Rating: { de: 'Bewertung', es: 'Valoración', pl: 'Ocena' },
  'Your review': { de: 'Deine Bewertung', es: 'Tu reseña', pl: 'Twoja opinia' },
  // The review validator's messages (store.ts validateReview)
  'Pick 1 to 5 stars': { de: 'Wähle 1 bis 5 Sterne', es: 'Elige de 1 a 5 estrellas', pl: 'Wybierz od 1 do 5 gwiazdek' },
  'Must be 3 to 500 characters': {
    de: 'Muss 3 bis 500 Zeichen lang sein',
    es: 'Debe tener entre 3 y 500 caracteres',
    pl: 'Musi mieć od 3 do 500 znaków',
  },
} satisfies PhraseBook

// Shown by scripts in public/ (window.tr from public/i18n.js): plain text with {placeholders}
export const clientAccountPhrases = {
  ...checkoutMessages,
  'We could not reach the shop. Check your connection and try again.': {
    de: 'Wir erreichen den Shop gerade nicht. Prüf deine Verbindung und versuch es noch mal.',
    es: 'No hemos podido conectar con la tienda. Revisa tu conexión e inténtalo de nuevo.',
    pl: 'Nie udało się połączyć ze sklepem. Sprawdź połączenie i spróbuj ponownie.',
  },
  'Payment failed: {status} {code}': {
    de: 'Zahlung fehlgeschlagen: {status} {code}',
    es: 'Pago fallido: {status} {code}',
    pl: 'Płatność nieudana: {status} {code}',
  },
  'Something went wrong on our side. Please try again in a moment.': {
    de: 'Bei uns ist etwas schiefgelaufen. Versuch es gleich noch mal.',
    es: 'Algo ha fallado por nuestra parte. Inténtalo de nuevo en un momento.',
    pl: 'Coś poszło nie tak po naszej stronie. Spróbuj ponownie za chwilę.',
  },
  // The API's field paths: English shows the path as it is, the other languages the form's label
  items: { de: 'Warenkorb', es: 'Carrito', pl: 'Koszyk' },
  shippingMethod: { de: 'Versandart', es: 'Método de envío', pl: 'Sposób dostawy' },
  deliveryDate: { de: 'Lieferdatum', es: 'Fecha de entrega', pl: 'Data dostawy' },
  discountCode: { de: 'Rabattcode', es: 'Código de descuento', pl: 'Kod rabatowy' },
  cardNumber: { de: 'Kartennummer', es: 'Número de tarjeta', pl: 'Numer karty' },
  currency: { de: 'Währung', es: 'Moneda', pl: 'Waluta' },
  'shippingAddress.name': { de: 'Vollständiger Name', es: 'Nombre completo', pl: 'Imię i nazwisko' },
  'shippingAddress.address': { de: 'Adresse', es: 'Dirección', pl: 'Adres' },
} satisfies ClientPhraseBook
