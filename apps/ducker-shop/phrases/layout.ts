import type { PhraseBook } from '../i18n.ts'

// Header, footer and the bits every page shares
export const layoutPhrases = {
  Main: { de: 'Hauptmenü', es: 'Menú principal', pl: 'Menu główne' },
  Deals: { de: 'Angebote', es: 'Ofertas', pl: 'Promocje' },
  Users: { de: 'Benutzer', es: 'Usuarios', pl: 'Użytkownicy' },
  Menu: { de: 'Menü', es: 'Menú', pl: 'Menu' },
  'change language': { de: 'Sprache ändern', es: 'cambiar idioma', pl: 'zmień język' },
  'Every duck tested in Chromium, Firefox and WebKit': {
    de: 'Jede Ente in Chromium, Firefox und WebKit getestet',
    es: 'Cada pato probado en Chromium, Firefox y WebKit',
    pl: 'Każda kaczka przetestowana w Chromium, Firefoxie i WebKicie',
  },
  'Quack responsibly': {
    de: 'Verantwortungsvoll quaken',
    es: 'Grazna con responsabilidad',
    pl: 'Kwacz odpowiedzialnie',
  },
  'Ships with zero known bugs (unless you ask for some)': {
    de: 'Ohne bekannte Bugs geliefert (außer du bestellst welche)',
    es: 'Sale sin bugs conocidos (salvo que los pidas)',
    pl: 'Zero znanych bugów (chyba że sam o nie poprosisz)',
  },
  'Rubber-duck debugging included': {
    de: 'Rubber-Duck-Debugging inklusive',
    es: 'Depuración con patito de goma incluida',
    pl: 'Debugowanie z gumową kaczką w zestawie',
  },
  'Flaky tests not accepted for returns': {
    de: 'Flaky Tests sind vom Umtausch ausgeschlossen',
    es: 'No aceptamos devoluciones de tests inestables',
    pl: 'Niestabilnych testów nie przyjmujemy do zwrotu',
  },
  'Seeded bugs on:': { de: 'Aktive Bugs:', es: 'Bugs activados:', pl: 'Włączone bugi:' },
  '{shop} is a demo shop for testing practice, built for the {blog} and as a training ground for AI testing agents. No real ducks are sold.':
    {
      de: '{shop} ist ein Demo-Shop zum Üben von Tests, gebaut für den {blog} und als Trainingsplatz für KI-Testagenten. Echte Enten gibt es hier nicht.',
      es: '{shop} es una tienda de demostración para practicar testing, creada para el {blog} y como campo de entrenamiento para agentes de testing con IA. Aquí no se venden patos de verdad.',
      pl: '{shop} to sklep demo do ćwiczenia testów, zbudowany dla {blog} i jako poligon dla agentów AI do testowania. Prawdziwych kaczek tu nie sprzedajemy.',
    },
  'DuckerQA blog': { de: 'DuckerQA-Blog', es: 'blog DuckerQA', pl: 'bloga DuckerQA' },
  'Find a pickup point': { de: 'Abholstelle finden', es: 'Buscar un punto de recogida', pl: 'Znajdź punkt odbioru' },
  'All pages and test accounts': {
    de: 'Alle Seiten und Testkonten',
    es: 'Todas las páginas y cuentas de prueba',
    pl: 'Wszystkie strony i konta testowe',
  },
  'Sandbox cards: {approved} approved, {declined} declined.': {
    de: 'Sandbox-Karten: {approved} genehmigt, {declined} abgelehnt.',
    es: 'Tarjetas de sandbox: {approved} aprobada, {declined} rechazada.',
    pl: 'Karty testowe: {approved} zaakceptowana, {declined} odrzucona.',
  },
  'Back to the shop': { de: 'Zurück zum Shop', es: 'Volver a la tienda', pl: 'Wróć do sklepu' },
  'Not found': { de: 'Nicht gefunden', es: 'No encontrado', pl: 'Nie znaleziono' },
  'This shop does not speak that language.': {
    de: 'Diese Sprache spricht der Shop nicht.',
    es: 'Esta tienda no habla ese idioma.',
    pl: 'Ten sklep nie mówi w tym języku.',
  },
} satisfies PhraseBook
