import React, { Suspense } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Helmet } from 'react-helmet-async';
import { Facebook, Instagram, Linkedin, MapPin as GoogleIcon } from 'lucide-react';
import { SemanticSelectors } from '../semantic/selectors';
import { ScrollProgress } from './ScrollProgress';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { AutoProjectsBridge } from './proyectos/AutoProjectsBridge';
import { getCanonicalPath } from '../lib/canonical';

export const Layout: React.FC = () => {
  const org = SemanticSelectors.getOrganization();
  const { pathname } = useLocation();
  const isLocalOfficeLanding = getCanonicalPath(pathname) === '/oficinas-moviles-cdmx/';
  const logoSrc = '/images/oficinas-modulares/logo-ce-440.webp';
  const footerHeadingColor = isLocalOfficeLanding ? 'text-orange-800' : 'text-brand-orange';
  const footerMutedColor = isLocalOfficeLanding ? 'text-brand-graphite' : 'text-brand-graphite/40';
  useScrollReveal(pathname);

  return (
    <div className="min-h-screen flex flex-col bg-brand-white" data-office-landing={isLocalOfficeLanding ? '' : undefined}>
      <Helmet>
        <script type="application/ld+json">
          {`
            {
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": "https://creativosespacios.mx/#organization",
                  "name": "Creativos Espacios",
                  "url": "https://creativosespacios.mx/",
                  "logo": {
                    "@type": "ImageObject",
                    "@id": "https://creativosespacios.mx/#logo",
                    "url": "https://creativosespacios.mx/images/logo-creativos-espacios.png",
                    "contentUrl": "https://creativosespacios.mx/images/logo-creativos-espacios.png",
                    "caption": "Creativos Espacios"
                  },
                  "description": "${org.description}",
                  "areaServed": {
                    "@type": "Country",
                    "name": "México"
                  },
                  "contactPoint": {
                    "@type": "ContactPoint",
                    "telephone": "${org.contact.telephone}",
                    "contactType": "sales",
                    "areaServed": "MX",
                    "availableLanguage": "Spanish"
                  }${isLocalOfficeLanding ? '' : `,
                  "sameAs": [
                    "${org.contact.whatsapp}",
                    "https://www.facebook.com/creativosespaciosmx",
                    "https://www.instagram.com/creativosespaciosmx/",
                    "https://www.linkedin.com/company/creativos-espacios/",
                    "https://www.google.com/search?q=Creativos%20Espacios%20%7C%20Venta%2C%20renta%20y%20adaptación%20de%20contenedores%20marítimos"
                  ]`}
                },
                {
                  "@type": "LocalBusiness",
                  "@id": "https://creativosespacios.mx/#localbusiness",
                  "name": "Creativos Espacios",
                  "image": "https://creativosespacios.mx/images/logo-creativos-espacios.png",
                  "url": "https://creativosespacios.mx/",
                  "telephone": "${org.contact.telephone}",
                  "email": "${org.contact.email}",
                  "address": {
                    "@type": "PostalAddress",
                    "streetAddress": "${org.contact.address.streetAddress}",
                    "addressLocality": "${org.contact.address.addressLocality}",
                    "addressRegion": "${org.contact.address.addressRegion}",
                    "postalCode": "${org.contact.address.postalCode}",
                    "addressCountry": "${org.contact.address.addressCountry}"
                  },
                  ${isLocalOfficeLanding ? '' : `"geo": {
                    "@type": "GeoCoordinates",
                    "latitude": 19.3248,
                    "longitude": -99.0494
                  },`}
                  "openingHoursSpecification": {
                    "@type": "OpeningHoursSpecification",
                    "dayOfWeek": ${JSON.stringify(org.contact.openingHours?.dayOfWeek ?? [])},
                    "opens": "${org.contact.openingHours?.opens ?? ''}",
                    "closes": "${org.contact.openingHours?.closes ?? ''}"
                  }${isLocalOfficeLanding ? '' : `,
                  "sameAs": [
                    "${org.contact.whatsapp}",
                    "https://www.facebook.com/creativosespaciosmx",
                    "https://www.instagram.com/creativosespaciosmx/",
                    "https://www.linkedin.com/company/creativos-espacios/"
                  ]`}
                },
                {
                  "@type": "WebSite",
                  "@id": "https://creativosespacios.mx/#website",
                  "url": "https://creativosespacios.mx/",
                  "name": "Creativos Espacios",
                  "publisher": {
                    "@id": "https://creativosespacios.mx/#organization"
                  },
                  "inLanguage": "es-MX"
                }
              ]
            }
          `}
        </script>
      </Helmet>
      <ScrollProgress />
      <Navbar showFloatingWhatsApp={!isLocalOfficeLanding} logoSrc={logoSrc} />
      <main className="flex-grow overflow-x-clip">
        <div key={pathname} className={isLocalOfficeLanding ? undefined : 'page-enter'}>
          <Suspense fallback={<div className="min-h-screen" />}>
            <Outlet />
            <AutoProjectsBridge pathname={pathname} />
          </Suspense>
        </div>
      </main>
      <footer className="bg-brand-gray/20 text-brand-graphite py-20 md:py-24 border-t border-brand-gray">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-20">
          <div>
            <img 
              src={logoSrc}
              alt="Creativos Espacios" 
              width={220}
              height={60}
              loading="lazy"
              decoding="async"
              className="h-16 md:h-20 mb-8 md:mb-10 object-contain mix-blend-multiply" 
              onError={(event) => {
                console.error(
                  "No fue posible cargar el logotipo del footer de Creativos Espacios:",
                  event.currentTarget.src
                );
              }}
            />
            <p className="text-brand-graphite text-sm md:text-base max-w-xs leading-relaxed font-sans mb-8">
              Soluciones modulares para empresas, industria y proyectos.
            </p>
            <div className="flex gap-4">
              <a href="https://www.facebook.com/creativosespaciosmx" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-brand-graphite/5 flex items-center justify-center text-brand-graphite hover:bg-brand-orange hover:text-white transition-all" aria-label="Facebook">
                <Facebook size={18} />
              </a>
              <a href="https://www.instagram.com/creativosespaciosmx/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-brand-graphite/5 flex items-center justify-center text-brand-graphite hover:bg-brand-orange hover:text-white transition-all" aria-label="Instagram">
                <Instagram size={18} />
              </a>
              <a href="https://www.linkedin.com/company/creativos-espacios/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-brand-graphite/5 flex items-center justify-center text-brand-graphite hover:bg-brand-orange hover:text-white transition-all" aria-label="LinkedIn">
                <Linkedin size={18} />
              </a>
              <a href="https://www.google.com/search?q=Creativos%20Espacios%20%7C%20Venta%2C%20renta%20y%20adaptación%20de%20contenedores%20marítimos" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-brand-graphite/5 flex items-center justify-center text-brand-graphite hover:bg-brand-orange hover:text-white transition-all" aria-label="Google My Profile">
                <GoogleIcon size={18} />
              </a>
            </div>
          </div>
          <div>
            <h3 className={`font-sans text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] mb-6 md:mb-10 ${footerHeadingColor}`}>Servicios</h3>
            <ul className="text-brand-graphite text-sm md:text-base space-y-4 md:space-y-5 font-sans">
              <li>
                <Link to="/soluciones/venta-renta/" className="hover:text-brand-orange transition-colors">
                  Venta y Renta de Contenedores
                </Link>
              </li>
              <li>
                <Link to="/renta-contenedores-cdmx/" className="hover:text-brand-orange transition-colors">
                  Renta de contenedores en CDMX
                </Link>
              </li>
              <li>
                <Link to="/soluciones/oficinas/" className="hover:text-brand-orange transition-colors">
                  Oficinas Reubicables
                </Link>
              </li>
              <li>
                <Link to="/proyectos/" className="hover:text-brand-orange transition-colors">
                  Proyectos
                </Link>
              </li>
              <li>
                <Link to="/nosotros/" className="hover:text-brand-orange transition-colors">
                  Sobre nosotros
                </Link>
              </li>
              <li>
                <Link to="/blog/" className="hover:text-brand-orange transition-colors">
                  Blog
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className={`font-sans text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] mb-6 md:mb-10 ${footerHeadingColor}`}>Contacto</h3>
            <p className="text-brand-graphite text-sm md:text-base leading-relaxed font-sans">
              {org.contact.email}
            </p>
            <p className="mt-2 text-brand-graphite text-sm md:text-base leading-relaxed font-sans">
              {org.contact.telephone}
            </p>
            <address className="not-italic">
            <a
              href="https://google.com/maps/place/Creativos+Espacios+%7C+Venta,+renta+y+adaptaci%C3%B3n+de+contenedores+mar%C3%ADtimos/data=!4m2!3m1!1s0x0:0xcf94e14da72b42e9?sa=X&ved=1t:2428&ictx=111"
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-2 block text-sm leading-relaxed font-sans transition-colors duration-200 ${isLocalOfficeLanding ? 'motion-focus text-brand-graphite underline underline-offset-4' : 'text-brand-graphite/60 hover:text-brand-orange focus-visible:outline-none focus-visible:text-brand-orange'}`}
            >
              {org.contact.address.formattedAddress}
            </a>
            </address>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 lg:px-12 mt-16 md:mt-24 pt-8 md:pt-10 border-t border-brand-gray flex flex-col md:flex-row justify-between items-center gap-6">
          <p className={`${footerMutedColor} text-xs uppercase tracking-widest font-sans`}>
            © 2026 Creativos Espacios. Todos los derechos reservados.
          </p>
          <div className="flex gap-8">
            <Link to="/privacidad/" className={`${footerMutedColor} text-[10px] uppercase tracking-widest hover:text-brand-orange transition-colors`}>
              Privacidad
            </Link>
            <Link to="/terminos/" className={`${footerMutedColor} text-[10px] uppercase tracking-widest hover:text-brand-orange transition-colors`}>
              Términos
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
