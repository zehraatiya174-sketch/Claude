/**
 * Theme system — single source of truth for every color in the HUD.
 *
 * Nothing in the components hardcodes a color: they all read the CSS
 * variables written by applyTheme(). Changing `presets.orange.primary`
 * (or picking another preset live in the settings panel) recolors the
 * entire interface instantly.
 */

/** Selectable accent presets. `primary` drives glows, rings, gradients. */
export const presets = {
  orange: { primary: '#ff7b00', primaryDark: '#cc5f00', primaryLight: '#ffa347' },
  blue:   { primary: '#2f8bff', primaryDark: '#1f66c4', primaryLight: '#6fb0ff' },
  purple: { primary: '#9d5cff', primaryDark: '#7a3fd4', primaryLight: '#bf8fff' },
  red:    { primary: '#ff4655', primaryDark: '#c92f3d', primaryLight: '#ff7a85' },
  green:  { primary: '#2fd575', primaryDark: '#1fa458', primaryLight: '#6ee7a8' },
  white:  { primary: '#f4f6fb', primaryDark: '#c9ced9', primaryLight: '#ffffff' },
  pink:   { primary: '#ff5ca8', primaryDark: '#d43f86', primaryLight: '#ff8fc4' },
}

/** Tokens shared by every preset — surfaces, feedback colors, typography. */
export const baseTokens = {
  background: '#0b0e14',
  surface: 'rgba(16, 20, 30, 0.82)',
  surfaceSolid: '#141926',
  glass: 'rgba(18, 23, 34, 0.62)',
  glassLight: 'rgba(255, 255, 255, 0.06)',
  success: '#2fd575',
  danger: '#ff4655',
  warning: '#ffc247',
  info: '#2f8bff',
  text: '#f4f6fb',
  textSecondary: 'rgba(244, 246, 251, 0.62)',
  textMuted: 'rgba(244, 246, 251, 0.38)',
  border: 'rgba(255, 255, 255, 0.09)',
  shadow: '0 8px 32px rgba(0, 0, 0, 0.45)',
}

/** Default display settings, merged with saved + server config at runtime. */
export const defaultTheme = {
  preset: 'orange',
  custom: null,          // hex string overriding the preset primary
  opacity: 1,            // 0.5 .. 1  global surface opacity multiplier
  blur: 16,              // px backdrop blur on glass surfaces
  scale: 1,              // 0.8 .. 1.2 global HUD scale
  animations: true,
}

/** Converts '#rrggbb' to 'r, g, b' for use inside rgba() variables. */
export function hexToRgb(hex) {
  const value = hex.replace('#', '')
  const int = parseInt(value.length === 3 ? value.replace(/./g, '$&$&') : value, 16)
  return `${(int >> 16) & 255}, ${(int >> 8) & 255}, ${int & 255}`
}

/**
 * Writes the resolved theme onto :root. Every visual property in the HUD
 * derives from these variables, so this one function is the only place
 * where theme state touches the DOM.
 */
export function applyTheme(settings = defaultTheme) {
  const accents = settings.custom
    ? { primary: settings.custom, primaryDark: settings.custom, primaryLight: settings.custom }
    : presets[settings.preset] || presets.orange

  const root = document.documentElement
  const vars = {
    '--primary': accents.primary,
    '--primary-dark': accents.primaryDark,
    '--primary-light': accents.primaryLight,
    '--primary-rgb': hexToRgb(accents.primary),
    '--background': baseTokens.background,
    '--surface': baseTokens.surface,
    '--surface-solid': baseTokens.surfaceSolid,
    '--glass': baseTokens.glass,
    '--glass-light': baseTokens.glassLight,
    '--success': baseTokens.success,
    '--danger': baseTokens.danger,
    '--warning': baseTokens.warning,
    '--info': baseTokens.info,
    '--text': baseTokens.text,
    '--text-secondary': baseTokens.textSecondary,
    '--text-muted': baseTokens.textMuted,
    '--border': baseTokens.border,
    '--shadow': baseTokens.shadow,
    '--hud-opacity': String(settings.opacity),
    '--hud-blur': `${settings.blur}px`,
    '--hud-scale': String(settings.scale),
  }
  for (const [name, value] of Object.entries(vars)) root.style.setProperty(name, value)
  root.classList.toggle('no-animations', !settings.animations)
}
