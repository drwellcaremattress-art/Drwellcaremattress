"use client";

import { Phone } from 'lucide-react';
import { usePathname } from 'next/navigation';

export function FloatingContactButtons() {
  const pathname = usePathname();
  if (pathname === '/login') return null;

  return (
    <nav aria-label="Contact Dr. Well Care" className={`fixed z-40 right-3 sm:right-5 flex items-center gap-2 ${pathname?.startsWith('/product/') ? 'bottom-[5.5rem] lg:bottom-3' : 'bottom-[max(0.75rem,env(safe-area-inset-bottom))]'}`}>
      <a href="https://wa.me/919962705879?text=Hi%20Dr%20Well%20Care%2C%20I%20have%20an%20inquiry%20about%20your%20mattresses."
        target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" title="WhatsApp"
        className="grid place-items-center rounded-full w-11 h-11 bg-[#08774e] hover:bg-[#055d3c] text-white shadow-md">
        <svg className="h-6 w-6 fill-current shrink-0" aria-hidden="true" viewBox="0 0 24 24">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-1.137 4.155 4.316-1.134z" />
          <path d="M15.556 14.398c-.267-.134-1.583-.78-1.828-.87-.245-.089-.423-.134-.601.134-.178.267-.69.87-.846 1.047-.156.178-.312.201-.579.067-.267-.134-1.127-.416-2.147-1.326-.794-.708-1.33-1.582-1.486-1.85-.156-.267-.017-.411.117-.544.121-.12.267-.312.401-.468.134-.156.178-.267.267-.446.089-.178.045-.335-.022-.468-.067-.134-.601-1.448-.824-1.984-.217-.521-.437-.45-.601-.458l-.512-.009c-.178 0-.468.067-.713.335-.245.267-.936.914-.936 2.229 0 1.315.958 2.585 1.091 2.763.134.178 1.886 2.88 4.57 4.037.639.276 1.138.441 1.528.565.642.204 1.226.175 1.688.106.514-.077 1.583-.646 1.806-1.27.223-.624.223-1.159.156-1.27-.067-.111-.245-.178-.512-.312z" fill="currentColor" />
        </svg>
      </a>
      <a href="tel:9342922044" aria-label="Call Dr. Well Care" title="Call" className="hidden sm:grid place-items-center w-11 h-11 rounded-full bg-[#123449] text-white shadow-md">
        <Phone size={19} aria-hidden="true" />
      </a>
    </nav>
  );
}
