"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Truck, CalendarCheck } from 'lucide-react';

export interface HeroSlide {
  image: string;
  alt?: string;
  link?: string;
}

export interface LiveOfferData {
  title?: string;
  discountPercentage?: number;
  couponCode?: string;
  subtitle?: string;
  linkUrl?: string;
  isActive?: boolean;

  // Festive Card
  festiveCardImage?: string;
  festiveBadgeTitle?: string;
  festiveDiscount?: number;
  festiveCouponCode?: string;
  festiveLinkUrl?: string;

  // Main Banner Carousel
  mainBannerImage?: string;
  mainBannerLink?: string;
  mainBannerSlides?: HeroSlide[];

  // Showcase Card & Video
  showcaseCardImage?: string;
  showcaseCardVideoUrl?: string;
  showcaseCardTitle?: string;
  showcaseCardBrand?: string;
  showcaseCardLinkUrl?: string;
}

const DEFAULT_OFFER: LiveOfferData = { title: 'Pongal Offer' };

export function HomeHeroSection() {
  const [offer, setOffer] = useState<LiveOfferData>(DEFAULT_OFFER);
  // Instantly load from localStorage if available to prevent flash of old content on refresh
  useEffect(() => {
    try {
      const cached = localStorage.getItem('drwell_live_offer');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === 'object') {
          setOffer((prev) => ({ ...prev, ...parsed }));
        }
      }
    } catch (e) {}

    // Fetch active offer from Admin DB
    fetch('/api/offers', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && data.offer) {
          setOffer((prev) => ({
            ...prev,
            ...data.offer,
          }));
          try {
            localStorage.setItem('drwell_live_offer', JSON.stringify(data.offer));
          } catch (e) {}
        }
      })
      .catch(() => { });
  }, []);

  const campaign = offer.festiveBadgeTitle || offer.title || 'Pongal Offer';
  const seasonal = /new\s*year|pongal/i.test(campaign);
  return (
    <section className="pt-24 sm:pt-28 text-[#132f3e]" aria-label="Dr. Well Care mattresses">
      <div className="grid md:grid-cols-[42%_58%] bg-[#f5f2ea]">
        <div className="flex flex-col justify-center items-start px-6 py-8 md:pl-[6vw] md:pr-8 md:py-12">
          {offer.isActive !== false && <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.16em] text-[#23635d]">
            <span className="h-px w-8 bg-current" />{seasonal ? 'Pongal Offer · 40% off' : campaign}
          </p>}
          <h1 className="mt-4 font-heading text-[clamp(2.35rem,4.6vw,5.5rem)] font-semibold leading-[1.04] tracking-[-0.05em]">
            Comfort that<br />feels like you.
          </h1>
          <p className="mt-4 max-w-sm text-base lg:text-lg leading-relaxed text-[#445968]">
            From the gentle give of memory foam to the bounce of natural latex, find your kind of support.
          </p>
          <a href="#product-listing-section" className="mt-6 inline-flex items-center gap-5 rounded-full bg-[#123449] px-6 py-4 text-sm font-bold text-white hover:bg-[#205470]">
            Shop mattresses <ArrowRight size={18} aria-hidden="true" />
          </a>
        </div>
        <Link href="/product/luxoria-latex" className="relative block aspect-[4/3] md:aspect-auto md:min-h-[36vw] group overflow-hidden">
          <Image src="https://res.cloudinary.com/m1dy2af4/image/upload/v1797855805/file_o4ythz.png"
            alt="Luxoria Latex mattress in a sunlit bedroom" priority fill sizes="(min-width: 768px) 58vw, 100vw"
            className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.025]" />
          <span className="absolute bottom-5 right-5 flex items-center gap-3 rounded-full bg-white/95 px-4 py-2.5 text-sm font-semibold">Luxoria Latex <ArrowRight size={16} /></span>
        </Link>
      </div>
      <div className="flex justify-center gap-3 sm:gap-10 py-5 border-b border-slate-200 text-xs sm:text-base font-semibold">
        <span className="flex items-center gap-2"><CalendarCheck size={19} />100 Days Free Trial</span>
        <span className="border-l border-slate-300" />
        <span className="flex items-center gap-2"><Truck size={20} />Doorstep Delivery</span>
      </div>
    </section>
  );
}
