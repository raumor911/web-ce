import React, { useState } from 'react';
import routesConfig from './routes.json';

type PageModule = { default: React.ComponentType };
type Page = React.FC & { preload: () => Promise<unknown> };

const RELOAD_KEY = 'ce-chunk-reload';

/** Tras un despliegue cambian los nombres de archivo: una sola recarga trae el HTML nuevo. */
const reloadOnce = () => {
  try {
    if (sessionStorage.getItem(RELOAD_KEY)) return;
    sessionStorage.setItem(RELOAD_KEY, '1');
  } catch {
    return; // sin almacenamiento no se puede evitar un bucle de recargas
  }
  window.location.reload();
};

/** Cada página viaja en su propio archivo JS; si ya se precargó, se pinta sin pasar por Suspense. */
const lazyPage = (loader: () => Promise<PageModule>): Page => {
  let loaded: React.ComponentType | undefined;
  const load = () =>
    loader().then(
      (module) => {
        loaded = module.default;
        return module;
      },
      (error) => {
        reloadOnce();
        throw error;
      },
    );
  const Deferred = React.lazy(load);
  const Component = () => {
    const [Current] = useState<React.ComponentType>(() => loaded ?? Deferred);
    return React.createElement(Current);
  };
  return Object.assign(Component, { preload: load });
};

export const Home = lazyPage(() => import('../pages/Home'));
export const VentaRenta = lazyPage(() => import('../pages/VentaRenta'));
export const Oficinas = lazyPage(() => import('../pages/Oficinas'));
export const Proyectos = lazyPage(() => import('../pages/Proyectos'));
export const ProyectosRealizados = lazyPage(() => import('../pages/ProyectosRealizados'));
export const Nosotros = lazyPage(() => import('../pages/Nosotros'));
export const Contacto = lazyPage(() => import('../pages/Contacto'));
export const Blog = lazyPage(() => import('../pages/Blog'));
export const CompraContenedoresCDMX = lazyPage(() => import('../pages/CompraContenedoresCDMX'));
export const RentaContenedoresCDMX = lazyPage(() => import('../pages/RentaContenedoresCDMX'));
export const ContenedoresUsadosCDMX = lazyPage(() => import('../pages/ContenedoresUsadosCDMX'));
export const Contenedor20PiesCDMX = lazyPage(() => import('../pages/Contenedor20PiesCDMX'));
export const Contenedor40PiesCDMX = lazyPage(() => import('../pages/Contenedor40PiesCDMX'));
export const Contenedor40HighCubeCDMX = lazyPage(() => import('../pages/Contenedor40HighCubeCDMX'));
export const ContenedoresAlmacenamientoCDMX = lazyPage(() => import('../pages/ContenedoresAlmacenamientoCDMX'));
export const ContenedoresBodegaCDMX = lazyPage(() => import('../pages/ContenedoresBodegaCDMX'));
export const ContenedoresObraCDMX = lazyPage(() => import('../pages/ContenedoresObraCDMX'));
export const OficinasMovilesCDMX = lazyPage(() => import('../pages/OficinasMovilesCDMX'));
export const OficinaSupervisionObraCDMX = lazyPage(() => import('../pages/OficinaSupervisionObraCDMX'));
export const ProveedorContenedoresCDMX = lazyPage(() => import('../pages/ProveedorContenedoresCDMX'));
export const ContenedoresDataCenterCDMX = lazyPage(() => import('../pages/ContenedoresDataCenterCDMX'));
export const DataCenterShells = lazyPage(() => import('../pages/DataCenterShells'));
export const ContenedoresOneTripCDMX = lazyPage(() => import('../pages/ContenedoresOneTripCDMX'));
export const ContenedorOneTrip20PiesCDMX = lazyPage(() => import('../pages/ContenedorOneTrip20PiesCDMX'));
export const ContenedorOneTrip40HighCubeCDMX = lazyPage(() => import('../pages/ContenedorOneTrip40HighCubeCDMX'));
export const ContenedoresOneTripArquitecturaCDMX = lazyPage(() => import('../pages/ContenedoresOneTripArquitecturaCDMX'));
export const ContenedoresOneTripEscuelasCDMX = lazyPage(() => import('../pages/ContenedoresOneTripEscuelasCDMX'));
export const ContenedoresOneTripCorporativosCDMX = lazyPage(() => import('../pages/ContenedoresOneTripCorporativosCDMX'));
export const Privacidad = lazyPage(() => import('../pages/Privacidad'));
export const Terminos = lazyPage(() => import('../pages/Terminos'));
export const NotFound = lazyPage(() => import('../pages/NotFound'));
export const BlogPost = lazyPage(() => import('../pages/BlogPost'));

export const componentRegistry: Record<string, Page> = {
  Home,
  VentaRenta,
  Oficinas,
  Proyectos,
  ProyectosRealizados,
  Nosotros,
  Contacto,
  Blog,
  CompraContenedoresCDMX,
  RentaContenedoresCDMX,
  ContenedoresUsadosCDMX,
  Contenedor20PiesCDMX,
  Contenedor40PiesCDMX,
  Contenedor40HighCubeCDMX,
  ContenedoresAlmacenamientoCDMX,
  ContenedoresBodegaCDMX,
  ContenedoresObraCDMX,
  OficinasMovilesCDMX,
  OficinaSupervisionObraCDMX,
  ProveedorContenedoresCDMX,
  ContenedoresDataCenterCDMX,
  DataCenterShells,
  ContenedoresOneTripCDMX,
  ContenedorOneTrip20PiesCDMX,
  ContenedorOneTrip40HighCubeCDMX,
  ContenedoresOneTripArquitecturaCDMX,
  ContenedoresOneTripEscuelasCDMX,
  ContenedoresOneTripCorporativosCDMX,
  Privacidad,
  Terminos,
  NotFound
};

const withoutSlash = (path: string) => path.replace(/\/+$/, '') || '/';

/** Descarga la página de la URL actual antes del primer render, para no vaciar el HTML prerenderizado. */
export const preloadRoute = (pathname: string): Promise<unknown> => {
  const path = withoutSlash(pathname);
  const route = routesConfig.find((item) => withoutSlash(item.path) === path);
  if (route) return componentRegistry[route.component]?.preload() ?? Promise.resolve();
  if (/^\/blog\/[^/]+$/.test(path)) return BlogPost.preload();
  if (path === '/soluciones') return Promise.resolve();
  return componentRegistry.NotFound.preload();
};
