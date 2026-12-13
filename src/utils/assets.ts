/**
 * Resolve caminhos públicos respeitando o subpath configurado em VITE_BASE_PATH
 * (ex.: "./" localmente ou "/biblioteca-pensadores-3d/" no GitHub Pages).
 */
export function resolveAssetUrl(relativePath: string): string {
  const cleanPath = relativePath.replace(/^\/+/, '');
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${cleanPath}`;
}
