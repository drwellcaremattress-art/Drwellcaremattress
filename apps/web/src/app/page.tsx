"use client";

import { SocialVideos } from '@/components/home/SocialVideos';
import { ProductListing } from '@/components/ui/ProductListing';
import { HomeHeroSection } from '@/components/home/HomeHeroSection';
import { ShieldCheck, Ruler, Wind, Factory } from 'lucide-react';

const features = [
  { icon: Factory, title: 'Direct from our factory', description: 'Premium mattresses without the middleman.' },
  { icon: Ruler, title: 'Made to fit', description: 'Standard and custom mattress sizes.' },
  { icon: Wind, title: 'Thoughtful comfort', description: 'Breathable fabrics, foam, latex and pocket springs.' },
  { icon: ShieldCheck, title: 'Warranty support', description: 'Warranty periods clearly shown on every mattress.' },
];

export default function Home() {
  return (
    <div className="flex flex-col bg-white overflow-x-clip">
      <HomeHeroSection />
      <div id="product-listing-section" className="scroll-mt-20 sm:scroll-mt-28">
        <ProductListing showFilters={false} homeCollection />
      </div>
      <SocialVideos />
      <section className="bg-white py-8 sm:py-14 border-t border-slate-200 text-[#123449]" aria-labelledby="why-well-care">
        <div className="max-w-[1450px] mx-auto px-4 sm:px-8 lg:px-12">
          <h2 id="why-well-care" className="font-heading text-2xl sm:text-3xl font-bold text-center tracking-tight mb-5 sm:mb-8">Why Dr. Well Care?</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {features.map(({icon: Icon, title, description}) => (
              <div key={title} className="rounded-xl border border-slate-200 bg-[#f8faf7] p-3.5 sm:p-6">
                <Icon className="text-[#19729c] mb-2.5" size={26} aria-hidden="true" />
                <h3 className="text-sm sm:text-base font-semibold leading-snug">{title}</h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
