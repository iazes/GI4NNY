// Tiny hash router. Routes look like #/clienti/c01. No library on purpose.

export type Route = { name: string; params: string[]; query: URLSearchParams; path: string };

const parse = (hash: string): Route => {
  const raw = hash.replace(/^#/, '') || '/oggi';
  const [pathPart = '/oggi', queryPart = ''] = raw.split('?');
  const parts = pathPart.split('/').filter(Boolean);
  return { name: parts[0] ?? 'oggi', params: parts.slice(1), query: new URLSearchParams(queryPart), path: pathPart };
};

class Router {
  route = $state<Route>(parse(typeof location === 'undefined' ? '' : location.hash));
  /** Depth of in-app navigation, used to decide what the Android Back button does. */
  depth = $state(0);

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('hashchange', () => {
        this.route = parse(location.hash);
      });
    }
  }

  go(path: string) {
    this.depth += 1;
    location.hash = path;
  }

  replace(path: string) {
    history.replaceState(null, '', `#${path}`);
    this.route = parse(location.hash);
  }

  back(): boolean {
    if (this.depth > 0) {
      this.depth -= 1;
      history.back();
      return true;
    }
    return false;
  }
}

export const router = new Router();

export const TAB_ROOTS = ['oggi', 'clienti', 'lavori', 'agenda', 'archivio'] as const;
export const isTabRoot = (r: Route) => (TAB_ROOTS as readonly string[]).includes(r.name) && r.params.length === 0;
