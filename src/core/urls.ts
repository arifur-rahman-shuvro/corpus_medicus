/** Prefix an app path with the deployment base path. Every internal link goes through this. */
export function withBase(path: string, base: string = import.meta.env.BASE_URL): string {
  const root = base.replace(/\/+$/, '');
  const clean = path.replace(/^\/+|\/+$/g, '');
  if (clean === '') return `${root}/`;
  const isFile = /\.[a-z0-9]+$/i.test(clean);
  return `${root}/${clean}${isFile ? '' : '/'}`;
}
