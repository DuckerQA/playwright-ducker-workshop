import type { ClientPhraseBook, PhraseBook } from '../i18n.ts'

// Admin users table, internal status, account exports, sitemap, Ducker Lite and the offline page
export const adminPhrases = {
  // Users table
  'Role for {email}': { de: 'Rolle für {email}', es: 'Rol de {email}', pl: 'Rola użytkownika {email}' },
  'Save role': { de: 'Rolle speichern', es: 'Guardar rol', pl: 'Zapisz rolę' },
  Delete: { de: 'Löschen', es: 'Eliminar', pl: 'Usuń' },
  Active: { de: 'Aktiv', es: 'Activo', pl: 'Aktywny' },
  Inactive: { de: 'Inaktiv', es: 'Inactivo', pl: 'Nieaktywny' },
  View: { de: 'Ansehen', es: 'Ver', pl: 'Zobacz' },
  'Filter users': { de: 'Benutzer filtern', es: 'Filtrar usuarios', pl: 'Filtruj użytkowników' },
  Filter: { de: 'Filtern', es: 'Filtrar', pl: 'Filtruj' },
  Name: { de: 'Name', es: 'Nombre', pl: 'Imię i nazwisko' },
  Email: { de: 'E-Mail', es: 'Correo electrónico', pl: 'E-mail' },
  Role: { de: 'Rolle', es: 'Rol', pl: 'Rola' },
  Status: { de: 'Status', es: 'Estado', pl: 'Status' },
  Actions: { de: 'Aktionen', es: 'Acciones', pl: 'Akcje' },
  'No users match the filter.': {
    de: 'Kein Benutzer passt zum Filter.',
    es: 'Ningún usuario coincide con el filtro.',
    pl: 'Żaden użytkownik nie pasuje do filtra.',
  },
  'User deleted': { de: 'Benutzer gelöscht', es: 'Usuario eliminado', pl: 'Użytkownik usunięty' },
  'Role updated for {email}': {
    de: 'Rolle von {email} aktualisiert',
    es: 'Rol actualizado para {email}',
    pl: 'Zmieniono rolę użytkownika {email}',
  },
  // User detail
  'Member since': { de: 'Mitglied seit', es: 'Miembro desde', pl: 'Z nami od' },
  'Back to users': { de: 'Zurück zu den Benutzern', es: 'Volver a usuarios', pl: 'Wróć do listy użytkowników' },
  active: { de: 'aktiv', es: 'activo', pl: 'aktywny' },
  inactive: { de: 'inaktiv', es: 'inactivo', pl: 'nieaktywny' },
  'User not found': { de: 'Benutzer nicht gefunden', es: 'Usuario no encontrado', pl: 'Nie znaleziono użytkownika' },
  'No user with that id.': {
    de: 'Unter dieser ID gibt es keinen Benutzer.',
    es: 'No hay ningún usuario con ese id.',
    pl: 'Nie ma użytkownika o takim id.',
  },
  'Access denied': { de: 'Zugriff verweigert', es: 'Acceso denegado', pl: 'Brak dostępu' },
  "You don't have access to this page.": {
    de: 'Auf diese Seite hast du keinen Zugriff.',
    es: 'No tienes acceso a esta página.',
    pl: 'Nie masz dostępu do tej strony.',
  },
  // Internal status
  'Internal status': { de: 'Interner Status', es: 'Estado interno', pl: 'Status wewnętrzny' },
  'Signed in as {username}. Uptime: {seconds}s. Seeded bugs: {bugs}.': {
    de: 'Angemeldet als {username}. Laufzeit: {seconds} s. Aktive Bugs: {bugs}.',
    es: 'Sesión iniciada como {username}. Tiempo activo: {seconds} s. Bugs activados: {bugs}.',
    pl: 'Zalogowano jako {username}. Czas działania: {seconds} s. Włączone bugi: {bugs}.',
  },
  hidden: { de: 'ausgeblendet', es: 'ocultos', pl: 'ukryte' },
  none: { de: 'keine', es: 'ninguno', pl: 'brak' },
  // Account exports
  Exports: { de: 'Exporte', es: 'Exportaciones', pl: 'Eksporty' },
  'Plan:': { de: 'Tarif:', es: 'Plan:', pl: 'Plan:' },
  'Export CSV': { de: 'CSV exportieren', es: 'Exportar CSV', pl: 'Eksportuj CSV' },
  'Export PDF': { de: 'PDF exportieren', es: 'Exportar PDF', pl: 'Eksportuj PDF' },
  'PDF export is a Premium feature.': {
    de: 'Der PDF-Export ist ein Premium-Feature.',
    es: 'La exportación a PDF es una función Premium.',
    pl: 'Eksport do PDF jest dostępny w planie Premium.',
  },
  Downloads: { de: 'Downloads', es: 'Descargas', pl: 'Pobrane pliki' },
  // Ducker Lite
  'Ducker Lite needs JavaScript. Use {link} instead.': {
    de: 'Ducker Lite braucht JavaScript. Geh stattdessen zu {link}.',
    es: 'Ducker Lite necesita JavaScript. Usa {link} en su lugar.',
    pl: 'Ducker Lite wymaga JavaScriptu. Zamiast tego przejdź do {link}.',
  },
  'your account': { de: 'deinem Konto', es: 'tu cuenta', pl: 'swojego konta' },
  Password: { de: 'Passwort', es: 'Contraseña', pl: 'Hasło' },
  'Sign in to Lite': { de: 'Bei Lite anmelden', es: 'Entrar en Lite', pl: 'Zaloguj się do Lite' },
  // Offline page (the service worker caches /offline at install, in the language of that request)
  "You're offline": { de: 'Du bist offline', es: 'Estás sin conexión', pl: 'Jesteś offline' },
  'This page needs a connection. Your cart is safe, try again in a moment.': {
    de: 'Diese Seite braucht eine Verbindung. Dein Warenkorb ist sicher, versuch es gleich noch mal.',
    es: 'Esta página necesita conexión. Tu carrito está a salvo, inténtalo de nuevo en un momento.',
    pl: 'Ta strona potrzebuje połączenia. Twój koszyk jest bezpieczny, spróbuj za chwilę.',
  },
  // Sitemap
  Shop: { de: 'Shop', es: 'Tienda', pl: 'Sklep' },
  Account: { de: 'Konto', es: 'Cuenta', pl: 'Konto' },
  'Admin and internal': { de: 'Admin und Interna', es: 'Administración e internos', pl: 'Admin i strony wewnętrzne' },
  Other: { de: 'Sonstiges', es: 'Otros', pl: 'Inne' },
  'Home: all ducks, quick view, promo bar': {
    de: 'Startseite: alle Enten, Schnellansicht, Promo-Leiste',
    es: 'Inicio: todos los patos, vista rápida, barra de promociones',
    pl: 'Strona główna: wszystkie kaczki, szybki podgląd, pasek promocji',
  },
  'Product page: {name}': {
    de: 'Produktseite: {name}',
    es: 'Página de producto: {name}',
    pl: 'Strona produktu: {name}',
  },
  Cart: { de: 'Warenkorb', es: 'Carrito', pl: 'Koszyk' },
  'Checkout (log in first)': {
    de: 'Kasse (erst anmelden)',
    es: 'Pago (inicia sesión antes)',
    pl: 'Finalizacja zamówienia (najpierw się zaloguj)',
  },
  'Wishlist, kept in this browser (IndexedDB)': {
    de: 'Wunschliste, gespeichert in diesem Browser (IndexedDB)',
    es: 'Lista de deseos, guardada en este navegador (IndexedDB)',
    pl: 'Lista życzeń, trzymana w tej przeglądarce (IndexedDB)',
  },
  'Deals: client-rendered, flash-sale countdown, live stock over WebSocket': {
    de: 'Angebote: clientseitig gerendert, Flash-Sale-Countdown, Live-Lagerbestand über WebSocket',
    es: 'Ofertas: renderizadas en el cliente, cuenta atrás de la oferta flash, stock en vivo por WebSocket',
    pl: 'Promocje: renderowane po stronie klienta, odliczanie do flash sale, stan magazynu na żywo przez WebSocket',
  },
  'Pickup points: map, geolocation, city picker': {
    de: 'Abholstellen: Karte, Geolokalisierung, Städteauswahl',
    es: 'Puntos de recogida: mapa, geolocalización, selector de ciudad',
    pl: 'Punkty odbioru: mapa, geolokalizacja, wybór miasta',
  },
  'Log in (the admin needs a 2FA code)': {
    de: 'Anmelden (der Admin braucht einen 2FA-Code)',
    es: 'Iniciar sesión (el admin necesita un código 2FA)',
    pl: 'Logowanie (admin potrzebuje kodu 2FA)',
  },
  'Create an account': { de: 'Konto erstellen', es: 'Crear una cuenta', pl: 'Załóż konto' },
  'Account: orders, total spent, CSV/PDF exports (log in first)': {
    de: 'Konto: Bestellungen, Gesamtausgaben, CSV-/PDF-Exporte (erst anmelden)',
    es: 'Cuenta: pedidos, total gastado, exportaciones CSV/PDF (inicia sesión antes)',
    pl: 'Konto: zamówienia, łączne wydatki, eksport CSV/PDF (najpierw się zaloguj)',
  },
  'Users table: filter, change role, delete (admin, editor)': {
    de: 'Benutzertabelle: filtern, Rolle ändern, löschen (admin, editor)',
    es: 'Tabla de usuarios: filtrar, cambiar rol, eliminar (admin, editor)',
    pl: 'Tabela użytkowników: filtrowanie, zmiana roli, usuwanie (admin, editor)',
  },
  'Ops status page (HTTP Basic auth)': {
    de: 'Statusseite fürs Ops-Team (HTTP Basic Auth)',
    es: 'Página de estado para ops (HTTP Basic auth)',
    pl: 'Strona statusu dla opsów (HTTP Basic auth)',
  },
  'Salary band per country and role': {
    de: 'Gehaltsspanne nach Land und Rolle',
    es: 'Banda salarial por país y puesto',
    pl: 'Widełki płacowe według kraju i stanowiska',
  },
  'What the service worker shows without a connection': {
    de: 'Was der Service Worker ohne Verbindung zeigt',
    es: 'Lo que muestra el service worker sin conexión',
    pl: 'Co pokazuje service worker, gdy nie ma połączenia',
  },
  'API health check (JSON)': {
    de: 'API-Healthcheck (JSON)',
    es: 'Health check de la API (JSON)',
    pl: 'Health check API (JSON)',
  },
  'Products API (JSON)': { de: 'Produkt-API (JSON)', es: 'API de productos (JSON)', pl: 'API produktów (JSON)' },
  'Everything in Ducker Shop, and the demo data to test it with. The passwords are public on purpose: this is a practice shop.':
    {
      de: 'Alles im Ducker Shop, plus die Demodaten, mit denen du es testest. Die Passwörter sind absichtlich öffentlich: Das hier ist ein Übungsshop.',
      es: 'Todo lo que hay en Ducker Shop y los datos de demo para probarlo. Las contraseñas son públicas a propósito: es una tienda de práctica.',
      pl: 'Wszystko, co jest w Ducker Shop, plus dane demo do testowania. Hasła są publiczne celowo: to sklep do ćwiczeń.',
    },
  'Test accounts': { de: 'Testkonten', es: 'Cuentas de prueba', pl: 'Konta testowe' },
  'Demo accounts': { de: 'Demokonten', es: 'Cuentas de demostración', pl: 'Konta demo' },
  'The admin logs in with a 2FA code: add the secret {secret} to an authenticator app.': {
    de: 'Der Admin meldet sich mit einem 2FA-Code an: Füg das Secret {secret} zu einer Authenticator-App hinzu.',
    es: 'El admin inicia sesión con un código 2FA: añade el secreto {secret} a una app de autenticación.',
    pl: 'Admin loguje się kodem 2FA: dodaj sekret {secret} do aplikacji uwierzytelniającej.',
  },
  'Ops page: {credentials} (HTTP Basic auth).': {
    de: 'Ops-Seite: {credentials} (HTTP Basic Auth).',
    es: 'Página de ops: {credentials} (HTTP Basic auth).',
    pl: 'Strona dla opsów: {credentials} (HTTP Basic auth).',
  },
  'Cards and codes': { de: 'Karten und Codes', es: 'Tarjetas y códigos', pl: 'Karty i kody' },
  approved: { de: 'genehmigt', es: 'aprobada', pl: 'zaakceptowana' },
  // Test card outcomes, shown with the decline code's underscores turned into spaces
  'card declined': { de: 'Karte abgelehnt', es: 'tarjeta rechazada', pl: 'karta odrzucona' },
  'insufficient funds': { de: 'Deckung nicht ausreichend', es: 'fondos insuficientes', pl: 'brak środków' },
  'expired card': { de: 'Karte abgelaufen', es: 'tarjeta caducada', pl: 'karta straciła ważność' },
  'discount code, {percent}% off the subtotal': {
    de: 'Rabattcode, {percent} % auf die Zwischensumme',
    es: 'código de descuento, {percent} % menos sobre el subtotal',
    pl: 'kod rabatowy, {percent}% zniżki od sumy częściowej',
  },
} satisfies PhraseBook

// Shown by scripts in public/ (window.tr from public/i18n.js): plain text with {placeholders}
export const clientAdminPhrases = {
  // exports.js
  'Export failed. Please try again.': {
    de: 'Export fehlgeschlagen. Versuch es bitte noch mal.',
    es: 'La exportación ha fallado. Inténtalo de nuevo.',
    pl: 'Eksport się nie udał. Spróbuj ponownie.',
  },
  'Export requested': { de: 'Export angefordert', es: 'Exportación solicitada', pl: 'Zlecono eksport' },
  'Your {format} export is ready': {
    de: 'Dein {format}-Export ist fertig',
    es: 'Tu exportación {format} está lista',
    pl: 'Eksport {format} jest gotowy',
  },
  'Download {format} export': {
    de: '{format}-Export herunterladen',
    es: 'Descargar exportación {format}',
    pl: 'Pobierz eksport {format}',
  },
  // lite.js
  'Not signed in.': { de: 'Nicht angemeldet.', es: 'No has iniciado sesión.', pl: 'Nie zalogowano.' },
  'Signed in as {email}': {
    de: 'Angemeldet als {email}',
    es: 'Sesión iniciada como {email}',
    pl: 'Zalogowano jako {email}',
  },
  'Invalid email or password': {
    de: 'E-Mail oder Passwort falsch',
    es: 'Correo o contraseña incorrectos',
    pl: 'Nieprawidłowy e-mail lub hasło',
  },
} satisfies ClientPhraseBook
