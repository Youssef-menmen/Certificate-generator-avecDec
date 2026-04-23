/**
 * fontLoader.js
 * Télécharge les polices Google Fonts en ArrayBuffer
 * et les met en cache pour les embarquer dans pdf-lib
 *
 * Stratégie : on charge le fichier .ttf directement via
 * le CSS de Google Fonts pour récupérer l'URL réelle du fichier,
 * puis on le fetch en binaire.
 */

/* Cache en mémoire : fontId → ArrayBuffer */
const fontCache = {};

/**
 * URLs directes des fichiers TTF pour chaque police
 * (récupérées depuis Google Fonts CDN)
 */
const FONT_TTF_URLS = {
  playfair:     'https://fonts.gstatic.com/s/playfairdisplay/v37/nuFiD-vYSZviVYUb_rj3ij__anPXDTzYh6Y.ttf',
  cinzel:       'https://fonts.gstatic.com/s/cinzel/v23/8vIU7ww63mVu7gt79mT7.ttf',
  lora:         'https://fonts.gstatic.com/s/lora/v35/0QI6MX1D_JOxE7fSbX0_d4.ttf',
  merriweather: 'https://fonts.gstatic.com/s/merriweather/v30/u-4n0qyriQwlOrhSvowK_l52xwNZWMf_.ttf',
  montserrat:   'https://fonts.gstatic.com/s/montserrat/v26/JTUHjIg1_i6t8kCHKm4532VJOt5-QNFgpCtr6Ew-.ttf',
  raleway:      'https://fonts.gstatic.com/s/raleway/v34/1Ptug8zYS_SKggPNyC0ISg.ttf',
  opensans:     'https://fonts.gstatic.com/s/opensans/v40/memSYaGs126MiZpBA-UvWbX2vVnXBbObj2OVZyOOSr4dVJWUgsjZ0C55.ttf',
  roboto:       'https://fonts.gstatic.com/s/roboto/v32/KFOlCnqEu92Fr1MmWUlfBBc4AMP6lQ.woff2',
  greatvibes:   'https://fonts.gstatic.com/s/greatvibes/v19/RWmMoKWR9v4ksMfaWd_JN9XKiaQ.ttf',
  pacifico:     'https://fonts.gstatic.com/s/pacifico/v22/FwZY7-Qmy14u9lezJ96A4sijpFu_.ttf',
};

/**
 * Charge la police en ArrayBuffer (avec cache)
 * @param {string} fontId
 * @returns {Promise<ArrayBuffer|null>}
 */
export async function loadFontBytes(fontId) {
  if (fontCache[fontId]) return fontCache[fontId];

  const url = FONT_TTF_URLS[fontId];
  if (!url) return null;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buffer = await res.arrayBuffer();
    fontCache[fontId] = buffer;
    return buffer;
  } catch (err) {
    console.warn(`[fontLoader] Impossible de charger "${fontId}":`, err.message);
    return null;
  }
}
