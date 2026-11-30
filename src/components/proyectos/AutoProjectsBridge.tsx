import React from 'react';
import { ProjectsBridge } from './ProjectsBridge';

const PROJECTS = '/proyectos-realizados-contenedores-modulares/';

/** Páginas que ya incluyen su propio enlace a proyectos realizados. */
const SELF_LINKED = new Set([
  '/',
  '/soluciones/venta-renta/',
  '/soluciones/oficinas/',
  '/proyectos/',
  '/oficinas-moviles-cdmx/',
]);

const COMMERCIAL = [
  '/compra-contenedores-cdmx',
  '/contenedores-nuevos-one-trip-cdmx',
  '/contenedor-one-trip-20-pies-cdmx',
  '/contenedor-one-trip-40-high-cube-cdmx',
  '/contenedores-one-trip-para-proyectos-arquitectonicos-cdmx',
  '/contenedores-one-trip-para-escuelas-cdmx',
  '/contenedores-one-trip-para-proyectos-corporativos-cdmx',
  '/renta-contenedores-cdmx',
  '/contenedores-usados-cdmx',
  '/contenedor-20-pies-cdmx',
  '/contenedor-40-pies-cdmx',
  '/contenedor-40-high-cube-cdmx',
  '/contenedores-para-almacenamiento-cdmx',
  '/contenedores-para-bodega-cdmx',
  '/contenedores-para-obra-cdmx',
  '/oficina-para-supervision-de-obra-cdmx',
  '/proveedor-de-contenedores-cdmx',
  '/contenedores-para-data-center-cdmx',
  '/nosotros',
];

const norm = (p: string) => (p.length > 1 ? p.replace(/\/$/, '') : p);

/** Continuidad hacia la evidencia: enlaza páginas de solución con proyectos realizados, sin duplicar contenido. */
export const AutoProjectsBridge: React.FC<{ pathname: string }> = ({ pathname }) => {
  const path = norm(pathname);
  if (SELF_LINKED.has(pathname) || SELF_LINKED.has(path + '/') || !COMMERCIAL.includes(path)) return null;

  if (path === '/contenedores-one-trip-para-escuelas-cdmx') {
    return (
      <ProjectsBridge
        to={`${PROJECTS}#capacitacion`}
        title="Un aula en contenedor, ya realizada."
        text="Mira un centro de capacitación modular sobre remolque, con lo que se documentó del proyecto."
        linkLabel="Ver el aula que viaja"
      />
    );
  }
  if (path === '/oficina-para-supervision-de-obra-cdmx') {
    return (
      <ProjectsBridge
        to={`${PROJECTS}#oficinas`}
        title="Así lucen las oficinas en contenedor ya instaladas."
        text="Oficinas de 20 y 40 pies, nuevas y usadas, con los acabados que se documentaron en cada caso."
        linkLabel="Ver oficinas realizadas"
      />
    );
  }
  return (
    <ProjectsBridge
      title="Mira cómo se ve un contenedor adaptado."
      text="Fotografías reales de oficinas, un laboratorio, un aula móvil y un edificio hechos con contenedores."
      linkLabel="Ver proyectos realizados"
    />
  );
};
