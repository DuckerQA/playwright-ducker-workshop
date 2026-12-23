import type { ClientPhraseBook, PhraseBook } from '../i18n.ts'

// Deals, pickup points and careers
export const dealsPhrases = {
  // --- Deals ---
  'Deals of the week': { de: 'Angebote der Woche', es: 'Ofertas de la semana', pl: 'Promocje tygodnia' },
  'Flash sale ends in {timer}': {
    de: 'Blitzangebot endet in {timer}',
    es: 'La oferta relámpago termina en {timer}',
    pl: 'Błyskawiczna wyprzedaż kończy się za {timer}',
  },
  'every day at midnight UTC': {
    de: 'jeden Tag um Mitternacht UTC',
    es: 'todos los días a medianoche UTC',
    pl: 'codziennie o północy UTC',
  },
  'Search deals': { de: 'Angebote durchsuchen', es: 'Buscar ofertas', pl: 'Szukaj w promocjach' },
  'Refresh deals': { de: 'Angebote neu laden', es: 'Actualizar ofertas', pl: 'Odśwież promocje' },
  'Something went wrong while loading deals.': {
    de: 'Beim Laden der Angebote ist etwas schiefgegangen.',
    es: 'Algo salió mal al cargar las ofertas.',
    pl: 'Coś poszło nie tak przy ładowaniu promocji.',
  },
  'Try again': { de: 'Nochmal versuchen', es: 'Reintentar', pl: 'Spróbuj ponownie' },
  'You are offline. Check your connection.': {
    de: 'Du bist offline. Prüf deine Verbindung.',
    es: 'Estás sin conexión. Revisa tu conexión a internet.',
    pl: 'Jesteś offline. Sprawdź połączenie.',
  },
  'Duck of the day': { de: 'Ente des Tages', es: 'Pato del día', pl: 'Kaczka dnia' },
  Promotion: { de: 'Aktion', es: 'Promoción', pl: 'Promocja' },
  'Free standard shipping from $50.': {
    de: 'Kostenloser Standardversand ab $50.',
    es: 'Envío estándar gratis a partir de $50.',
    pl: 'Darmowa dostawa standardowa od $50.',
  },
  'The deals page needs JavaScript. See {link}.': {
    de: 'Die Angebotsseite braucht JavaScript. Schau dir {link} an.',
    es: 'La página de ofertas necesita JavaScript. Mira {link}.',
    pl: 'Strona promocji wymaga JavaScriptu. Zobacz {link}.',
  },
  'all products': { de: 'alle Produkte', es: 'todos los productos', pl: 'wszystkie produkty' },
  // The "third-party" chat widget (routes/deals.ts)
  'Chat with us': { de: 'Chatte mit uns', es: 'Chatea con nosotros', pl: 'Napisz do nas' },

  // --- Pickup points ---
  'Pickup points': { de: 'Abholstellen', es: 'Puntos de recogida', pl: 'Punkty odbioru' },
  'Collect your ducks in person. We sort the pickup points by distance from you.': {
    de: 'Hol deine Enten persönlich ab. Wir sortieren die Abholstellen nach Entfernung zu dir.',
    es: 'Recoge tus patos en persona. Ordenamos los puntos de recogida según lo cerca que estén de ti.',
    pl: 'Odbierz kaczki osobiście. Sortujemy punkty odbioru według odległości od ciebie.',
  },
  'Use my location': { de: 'Meinen Standort verwenden', es: 'Usar mi ubicación', pl: 'Użyj mojej lokalizacji' },
  'Or pick a city': { de: 'Oder wähl eine Stadt', es: 'O elige una ciudad', pl: 'Albo wybierz miasto' },
  'Show nearest': { de: 'Nächste anzeigen', es: 'Mostrar los más cercanos', pl: 'Pokaż najbliższe' },
  'Map of pickup points': {
    de: 'Karte der Abholstellen',
    es: 'Mapa de puntos de recogida',
    pl: 'Mapa punktów odbioru',
  },
  'Selected pickup point': {
    de: 'Ausgewählte Abholstelle',
    es: 'Punto de recogida seleccionado',
    pl: 'Wybrany punkt odbioru',
  },
  'Nearest to {city}': { de: 'Am nächsten an {city}', es: 'Más cercanos a {city}', pl: 'Najbliżej: {city}' },
  // City names from data.ts (the point names and street addresses stay as they are)
  Warsaw: { de: 'Warschau', es: 'Varsovia', pl: 'Warszawa' },
  Kraków: { de: 'Krakau', es: 'Cracovia', pl: 'Kraków' },
  Berlin: { de: 'Berlin', es: 'Berlín', pl: 'Berlin' },
  London: { de: 'London', es: 'Londres', pl: 'Londyn' },
  Lisbon: { de: 'Lissabon', es: 'Lisboa', pl: 'Lizbona' },
  'New York': { de: 'New York', es: 'Nueva York', pl: 'Nowy Jork' },

  // --- Careers ---
  Careers: { de: 'Karriere', es: 'Trabaja con nosotros', pl: 'Kariera' },
  'Salary bands': { de: 'Gehaltsbänder', es: 'Bandas salariales', pl: 'Widełki płacowe' },
  // Role (table header) comes from the admin book: one key, one translation
  Country: { de: 'Land', es: 'País', pl: 'Kraj' },
  Minimum: { de: 'Minimum', es: 'Mínimo', pl: 'Minimum' },
  Maximum: { de: 'Maximum', es: 'Máximo', pl: 'Maksimum' },
  Currency: { de: 'Währung', es: 'Moneda', pl: 'Waluta' },
  'Salary bands need JavaScript. Ask us at {email}.': {
    de: 'Die Gehaltsbänder brauchen JavaScript. Frag uns unter {email}.',
    es: 'Las bandas salariales necesitan JavaScript. Pregúntanos en {email}.',
    pl: 'Widełki płacowe wymagają JavaScriptu. Zapytaj nas: {email}.',
  },
  'Salary band': { de: 'Gehaltsband', es: 'Banda salarial', pl: 'Widełki płacowe' },
  // {role} is one of the roles below, already translated
  '{role} salary in {country}': {
    de: '{role}-Gehalt in {country}',
    es: 'Salario de {role} en {country}',
    pl: '{role} - widełki płacowe ({country})',
  },
  // Only used inside the heading above, so Spanish is lower case ("Salario de ingeniero en DE")
  Engineer: { de: 'Ingenieur', es: 'ingeniero', pl: 'Inżynier' },
  Designer: { de: 'Designer', es: 'diseñador', pl: 'Projektant' },
  Manager: { de: 'Manager', es: 'mánager', pl: 'Menedżer' },
  'No salary band': { de: 'Kein Gehaltsband', es: 'Sin banda salarial', pl: 'Brak widełek' },
  'We are not hiring for that role there yet.': {
    de: 'Für diese Rolle stellen wir dort noch nicht ein.',
    es: 'Todavía no contratamos para ese puesto allí.',
    pl: 'Na to stanowisko jeszcze tam nie rekrutujemy.',
  },
} satisfies PhraseBook

// Shown by scripts in public/ (window.tr from public/i18n.js): plain text with {placeholders}.
// No plural functions here, so counts are worded to fit any number ("Promocje: 5").
export const clientDealsPhrases = {
  // --- deals.js ---
  'Sold out': { de: 'Ausverkauft', es: 'Agotado', pl: 'Wyprzedane' },
  'Only {n} left': { de: 'Nur noch {n} da', es: 'Últimas unidades: {n}', pl: 'Zostało tylko: {n}' },
  'In stock': { de: 'Auf Lager', es: 'En stock', pl: 'Dostępne' },
  // Visually hidden before the new and the old price
  Now: { de: 'Jetzt', es: 'Ahora', pl: 'Teraz' },
  was: { de: 'vorher', es: 'antes', pl: 'wcześniej' },
  'Loading deals…': { de: 'Angebote werden geladen…', es: 'Cargando ofertas…', pl: 'Ładujemy promocje…' },
  '{n} deals': { de: 'Angebote: {n}', es: 'Ofertas: {n}', pl: 'Promocje: {n}' },
  'No deals right now': {
    de: 'Gerade keine Angebote',
    es: 'Ahora mismo no hay ofertas',
    pl: 'Na razie żadnych promocji',
  },
  'Duck of the day failed: {message}': {
    de: 'Ente des Tages fehlgeschlagen: {message}',
    es: 'Falló el pato del día: {message}',
    pl: 'Kaczka dnia się wysypała: {message}',
  },
  'Duck of the day is unavailable.': {
    de: 'Die Ente des Tages ist gerade nicht verfügbar.',
    es: 'El pato del día no está disponible.',
    pl: 'Kaczka dnia jest chwilowo niedostępna.',
  },
  'Duck of the day: {name} ({price})': {
    de: 'Ente des Tages: {name} ({price})',
    es: 'Pato del día: {name} ({price})',
    pl: 'Kaczka dnia: {name} ({price})',
  },

  // --- pickup.js ---
  '&copy; {osm} contributors': {
    de: '&copy; {osm}-Mitwirkende',
    es: '&copy; colaboradores de {osm}',
    pl: '&copy; współtwórcy {osm}',
  },
  'Zoom in': { de: 'Vergrößern', es: 'Acercar', pl: 'Przybliż' },
  'Zoom out': { de: 'Verkleinern', es: 'Alejar', pl: 'Oddal' },
  'Could not load pickup points. Please try again.': {
    de: 'Die Abholstellen konnten nicht geladen werden. Versuch es nochmal.',
    es: 'No se pudieron cargar los puntos de recogida. Inténtalo de nuevo.',
    pl: 'Nie udało się wczytać punktów odbioru. Spróbuj ponownie.',
  },
  'You are here': { de: 'Du bist hier', es: 'Estás aquí', pl: 'Tu jesteś' },
  'Nearest to your location': {
    de: 'Am nächsten an deinem Standort',
    es: 'Más cercanos a tu ubicación',
    pl: 'Najbliżej twojej lokalizacji',
  },
  'International delivery: 7-10 days': {
    de: 'Internationaler Versand: 7-10 Tage',
    es: 'Envío internacional: 7-10 días',
    pl: 'Dostawa międzynarodowa: 7-10 dni',
  },
  'Delivery: 2-3 days': { de: 'Lieferung: 2-3 Tage', es: 'Entrega: 2-3 días', pl: 'Dostawa: 2-3 dni' },
  'Location is not available. Pick your city instead.': {
    de: 'Standort nicht verfügbar. Wähl stattdessen deine Stadt.',
    es: 'La ubicación no está disponible. Elige tu ciudad.',
    pl: 'Lokalizacja jest niedostępna. Wybierz swoje miasto.',
  },
  'Finding your location…': {
    de: 'Wir suchen deinen Standort…',
    es: 'Buscando tu ubicación…',
    pl: 'Szukamy twojej lokalizacji…',
  },
  // Cities and opening hours from data.ts, shown in the selected point's details
  Warsaw: { de: 'Warschau', es: 'Varsovia', pl: 'Warszawa' },
  Kraków: { de: 'Krakau', es: 'Cracovia', pl: 'Kraków' },
  Berlin: { de: 'Berlin', es: 'Berlín', pl: 'Berlin' },
  London: { de: 'London', es: 'Londres', pl: 'Londyn' },
  Lisbon: { de: 'Lissabon', es: 'Lisboa', pl: 'Lizbona' },
  'New York': { de: 'New York', es: 'Nueva York', pl: 'Nowy Jork' },
  'Mon-Sat 9:00-19:00': { de: 'Mo-Sa 9:00-19:00', es: 'lun-sáb 9:00-19:00', pl: 'pon.-sob. 9:00-19:00' },
  'Mon-Fri 10:00-18:00': { de: 'Mo-Fr 10:00-18:00', es: 'lun-vie 10:00-18:00', pl: 'pon.-pt. 10:00-18:00' },
  'Mon-Sat 8:00-20:00': { de: 'Mo-Sa 8:00-20:00', es: 'lun-sáb 8:00-20:00', pl: 'pon.-sob. 8:00-20:00' },
  'Every day 9:00-17:00': {
    de: 'Täglich 9:00-17:00',
    es: 'Todos los días 9:00-17:00',
    pl: 'Codziennie 9:00-17:00',
  },
  'Tue-Sun 11:00-19:00': { de: 'Di-So 11:00-19:00', es: 'mar-dom 11:00-19:00', pl: 'wt.-niedz. 11:00-19:00' },
  'Every day 8:00-22:00': {
    de: 'Täglich 8:00-22:00',
    es: 'Todos los días 8:00-22:00',
    pl: 'Codziennie 8:00-22:00',
  },

  // --- careers.js ---
  'Loading salary bands…': {
    de: 'Gehaltsbänder werden geladen…',
    es: 'Cargando bandas salariales…',
    pl: 'Ładujemy widełki płacowe…',
  },
  'Salary bands are not available right now.': {
    de: 'Die Gehaltsbänder sind gerade nicht verfügbar.',
    es: 'Las bandas salariales no están disponibles ahora mismo.',
    pl: 'Widełki płacowe są teraz niedostępne.',
  },
  '{n} salary bands': { de: 'Gehaltsbänder: {n}', es: 'Bandas salariales: {n}', pl: 'Widełki płacowe: {n}' },
  // Role codes from GET /api/salary-bands: the API keeps the codes, the table shows words
  ENGINEER: { de: 'Ingenieur', es: 'Ingeniero', pl: 'Inżynier' },
  DESIGNER: { de: 'Designer', es: 'Diseñador', pl: 'Projektant' },
  MANAGER: { de: 'Manager', es: 'Mánager', pl: 'Menedżer' },
} satisfies ClientPhraseBook
