import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Poppins, DM_Sans, Work_Sans } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { FloatingContactButtons } from "@/components/ui/FloatingContactButtons";
import { Providers } from "@/components/Providers";

// Load fonts matching blueprint
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const workSans = Work_Sans({ subsets: ["latin"], variable: "--font-work-sans" });
const poppins = Poppins({ weight: ["400", "500", "600", "700"], subsets: ["latin"], variable: "--font-poppins" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });

export const metadata: Metadata = {
  title: "Dr Well Care - Orthopaedic & Wellness Mattresses",
  description: "Say No To Back Pain with Dr Well Care's orthopaedic and memory foam mattresses. 10-Year Warranty.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/icon.png", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/images/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '928656539737088');
            fbq('track', 'PageView');
          `}
        </Script>
        <Script id="dwc-google-ads" strategy="afterInteractive">
          {`
          (function () {
            if (window.dwcAdsReady || /^\\/(admin|dealer)(\\/|$)/.test(location.pathname)) return;
            window.dwcAdsReady = true;
            window.dataLayer = window.dataLayer || [];
            window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
            window.gtag('js', new Date());
            window.gtag('config', 'AW-18362426776');
            // Only retain a source flag for same-tab navigation, never the click ID.
            var query = new URLSearchParams(location.search);
            var source = (query.get('utm_source') || '').toLowerCase();
            var medium = (query.get('utm_medium') || '').toLowerCase();
            var fromAds = ['gclid', 'gbraid', 'wbraid'].some(function (key) {
              return !!(query.get(key) || '').trim();
            }) || (['google', 'googleads', 'youtube'].includes(source) &&
              ['cpc', 'ppc', 'paid', 'paidsearch', 'paid_search', 'paidvideo', 'display', 'cpv'].includes(medium));
            try {
              var refKey = 'dwc.adsUntil';
              var reload = performance.getEntriesByType('navigation')[0]?.type === 'reload';
              if (!fromAds && !source && !medium && !query.has('fbclid') &&
                  (reload || document.referrer.startsWith(location.origin + '/'))) {
                fromAds = Number(sessionStorage.getItem(refKey)) > Date.now();
              }
              if (fromAds) sessionStorage.setItem(refKey, String(Date.now() + 1800000));
              else sessionStorage.removeItem(refKey);
            } catch {}
            function markWhatsApp(link) {
              if (!fromAds || !link || link.hostname !== 'wa.me' || link.pathname !== '/919962705879') return;
              var url = new URL(link.href);
              var message = url.searchParams.get('text') || '';
              if (message.includes('Ref: Google Ads')) return;
              url.searchParams.set('text', message + (message ? String.fromCharCode(10) : '') + 'Ref: Google Ads');
              link.href = url.href;
            }
            document.querySelectorAll('a[href^="https://wa.me/919962705879"]').forEach(markWhatsApp);
            document.addEventListener('click', function (event) {
              if (!event.isTrusted || !(event.target instanceof Element)) return;
              var link = event.target.closest('a[href]');
              if (!link || /^\\/(admin|dealer)(\\/|$)/.test(location.pathname)) return;
              var label;
              if (link.protocol === 'tel:') {
                label = 'ipv-CNL9o9UdEJjL8bNE';
              } else if (link.protocol === 'whatsapp:' ||
                (link.protocol === 'https:' && ['wa.me', 'api.whatsapp.com', 'web.whatsapp.com'].includes(link.hostname))) {
                markWhatsApp(link);
                label = 'liR-CLGfoNUdEJjL8bNE';
              } else return;
              window.gtag('event', 'conversion', {
                send_to: 'AW-18362426776/' + label,
                value: 1.0, currency: 'INR', transport_type: 'beacon'
              });
            }, true);
            var tag = document.createElement('script');
            tag.async = true;
            tag.src = 'https://www.googletagmanager.com/gtag/js?id=AW-18362426776';
            document.head.appendChild(tag);
          })();
          `}
        </Script>
      </head>
      <body className={`${inter.variable} ${poppins.variable} ${dmSans.variable} ${workSans.variable} font-body bg-surface text-ink min-h-screen flex flex-col`}>
        <noscript>
          <img 
            height="1" 
            width="1" 
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=928656539737088&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        <Providers>
          <Navbar />
          <CartDrawer />
          <FloatingContactButtons />
          <main className="flex-grow">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
