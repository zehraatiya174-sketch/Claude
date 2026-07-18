/**
 * Chat role registry: display label + accent for every message kind.
 * Colors reference theme variables where the meaning matches (danger,
 * success…) so role accents follow theme edits automatically; fixed
 * RP-convention colors (police blue, gang purple…) stay literal.
 */
export const chatRoles = {
  admin:  { label: 'Admin',  color: 'var(--danger)' },
  system: { label: 'System', color: 'var(--primary)' },
  ems:    { label: 'EMS',    color: '#ff6b81' },
  police: { label: 'Police', color: '#4da3ff' },
  gang:   { label: 'Gang',   color: '#b06bff' },
  family: { label: 'Family', color: '#37d6c3' },
  ad:     { label: 'Ad',     color: 'var(--warning)' },
  ooc:    { label: 'OOC',    color: '#9aa7bd' },
  local:  { label: 'Local',  color: 'var(--text-secondary)' },
  me:     { label: 'Me',     color: '#d5a6ff' },
  do:     { label: 'Do',     color: '#8fd0ff' },
}

export function roleOf(name) {
  return chatRoles[name] || chatRoles.local
}
