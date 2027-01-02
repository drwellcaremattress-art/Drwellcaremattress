"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Truck, CalendarCheck, Play, Pause } from 'lucide-react';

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

import { range } from '@/lib/storefront';
import { ModelName } from '@/components/ui/ModelName';

const slides = [
  ['mona-lite','v1797848310/file_ula9uj.png'],
  ['ecolatex-6','v1797855006/file_glavlq.png'],
  ['memory-dump-6','v1797860149/file_uooeav.png'],
  ['luxoria','v1797855772/file_x87spb.png'],
  ['luxoria-latex','v1797855805/file_o4ythz.png']
].map(([slug,path], index) => ({
  ...range[index], slug, image: 'https://res.cloudinary.com/m1dy2af4/image/upload/' + path
}));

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
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const startX = React.useRef<number | null>(null);
  useEffect(() => {
    setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive(i => (i + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [playing]);
  const choose = (index: number) => {
    setActive((index + slides.length) % slides.length);
    setPlaying(false);
  };
  const current = slides[active];
  return (
    <section className="pt-24 sm:pt-28 text-[#102f42]" aria-label="Mattress collection" aria-roledescription="carousel">
      <div className="bg-[#f2f5ef]">
        <div className="grid md:grid-cols-[43%_57%] max-w-[1760px] mx-auto">
          <div className="px-5 py-6 md:py-10 md:px-[4vw] lg:pl-[6vw] flex flex-col justify-center items-start">
            {offer.isActive !== false && <p className="font-extrabold uppercase tracking-[.12em] text-xs sm:text-sm text-[#16634c]">
              {seasonal ? 'Pongal offer · 40% off' : campaign}
            </p>}
            <h1 className="font-heading font-black text-[clamp(2rem,4.6vw,5.2rem)] tracking-[-0.045em] leading-[1.12] mt-3">
              <ModelName name={current.title} />
            </h1>
            <p className="mt-2 font-bold text-base sm:text-xl leading-snug min-h-[2.8em] max-w-sm">{current.feel}</p>
            <div className="mt-4 flex flex-wrap gap-4 items-center">
              <Link href={'/product/' + current.slug} className="rounded-full bg-[#10354b] text-white px-5 py-3 inline-flex gap-3 items-center text-sm font-extrabold">
                View mattress <ArrowRight size={17} />
              </Link>
              <a className="font-bold text-sm underline underline-offset-4" href="#product-listing-section">Shop all five</a>
            </div>
          </div>
          <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[36vw] xl:min-h-[32vw] overflow-hidden bg-[#e5e7df] touch-pan-y"
            onTouchStart={e => { startX.current = e.touches[0].clientX; }}
            onTouchEnd={e => {
              const dx = startX.current === null ? 0 : e.changedTouches[0].clientX - startX.current;
              startX.current = null;
              if (Math.abs(dx) > 50) choose(active + (dx < 0 ? 1 : -1));
            }}>
            <Link href={'/product/' + current.slug} aria-label={'View ' + current.title}>
              {slides.map((slide,i) => <Image key={slide.slug} src={slide.image} fill
                alt={i === active ? slide.title : ''} sizes="(min-width:768px) 57vw, 100vw"
                priority={i === 0} className={'object-cover motion-safe:transition-opacity motion-safe:duration-700 ' + (i === active ? 'opacity-100' : 'opacity-0')} />)}
            </Link>
            <button type="button" aria-label={playing ? 'Pause slideshow' : 'Play slideshow'} onClick={() => setPlaying(!playing)}
              className="absolute right-4 bottom-4 rounded-full grid place-items-center w-11 h-11 bg-white/95 shadow-sm">
              {playing ? <Pause size={17} /> : <Play size={17} />}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-5 gap-1 md:gap-4 px-2 py-3 sm:py-5 mx-auto max-w-6xl">
          {slides.map((slide,i) => <button key={slide.slug} type="button" onClick={() => choose(i)} aria-pressed={i === active}
            className={'flex flex-col md:flex-row items-center justify-center gap-1 md:gap-3 py-2 px-1 text-[11px] sm:text-sm lg:text-base font-extrabold rounded-xl border-2 ' + (i === active ? 'bg-white border-[#006eaf] text-[#006eaf]' : 'border-transparent hover:bg-white')}>
            <Image src={slide.image} width={58} height={44} sizes="58px" className="w-12 h-9 md:w-14 md:h-11 rounded-lg object-cover" alt="" />
            <span>{slide.title}</span>
          </button>)}
        </div>
      </div>
      <div className="flex justify-center gap-3 sm:gap-10 py-5 border-b border-slate-200 text-xs sm:text-base font-extrabold">
        <span className="flex items-center gap-2"><CalendarCheck size={19} />100 Days Free Trial</span>
        <span className="border-l border-slate-300" />
        <span className="flex items-center gap-2"><Truck size={20} />Doorstep Delivery</span>
      </div>
    </section>
  );
}
