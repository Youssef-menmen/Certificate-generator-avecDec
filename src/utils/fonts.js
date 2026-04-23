/**
 * fonts.js — liste des polices disponibles pour le nom sur le certificat
 * Chaque police est chargée dynamiquement depuis Google Fonts.
 */

export const FONTS = [
  { id: 'playfair',     label: 'Playfair Display', family: "'Playfair Display', Georgia, serif",   google: 'Playfair+Display:wght@700' },
  { id: 'cinzel',       label: 'Cinzel',            family: "'Cinzel', Georgia, serif",              google: 'Cinzel:wght@700' },
  { id: 'lora',         label: 'Lora',              family: "'Lora', Georgia, serif",                google: 'Lora:wght@700' },
  { id: 'merriweather', label: 'Merriweather',      family: "'Merriweather', Georgia, serif",        google: 'Merriweather:wght@700' },
  { id: 'montserrat',   label: 'Montserrat',        family: "'Montserrat', Arial, sans-serif",       google: 'Montserrat:wght@700' },
  { id: 'raleway',      label: 'Raleway',           family: "'Raleway', Arial, sans-serif",          google: 'Raleway:wght@700' },
  { id: 'opensans',     label: 'Open Sans',         family: "'Open Sans', Arial, sans-serif",        google: 'Open+Sans:wght@700' },
  { id: 'roboto',       label: 'Roboto',            family: "'Roboto', Arial, sans-serif",           google: 'Roboto:wght@700' },
  { id: 'greatvibes',   label: 'Great Vibes',       family: "'Great Vibes', cursive",                google: 'Great+Vibes' },
  { id: 'pacifico',     label: 'Pacifico',          family: "'Pacifico', cursive",                   google: 'Pacifico' },
];

export const DEFAULT_FONT_ID = 'playfair';

/** Charge dynamiquement une Google Font si pas déjà chargée */
export function loadGoogleFont(font) {
  const id = `gfont-${font.id}`;
  if (document.getElementById(id)) return Promise.resolve();
  return new Promise((resolve) => {
    const link = document.createElement('link');
    link.id   = id;
    link.rel  = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${font.google}&display=swap`;
    link.onload = resolve;
    link.onerror = resolve; // ne bloque pas si offline
    document.head.appendChild(link);
  });
}

/** Retourne l'objet font depuis son id */
export function getFontById(id) {
  return FONTS.find(f => f.id === id) || FONTS[0];
}
