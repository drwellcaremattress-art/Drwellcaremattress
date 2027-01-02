"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Truck, CalendarCheck, Play, Pause, ChevronLeft, ChevronRight } from 'lucide-react';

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
  const campaignDiscount = offer.festiveDiscount || offer.discountPercentage || (seasonal ? 40 : 0);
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
    <section className="pt-[92px] sm:pt-[100px] text-[#102f42] bg-white" aria-label="Featured mattresses" aria-roledescription="carousel">
      <div className="max-w-[1650px] mx-auto px-3 sm:px-6 lg:px-9">
        <div className="overflow-hidden rounded-[24px] md:rounded-[36px] bg-[#092a40] shadow-[0_14px_40px_-20px_rgba(9,42,64,.45)] grid md:grid-cols-[minmax(0,.86fr)_minmax(0,1.14fr)]">
          <div className="relative isolate px-6 pt-7 pb-8 sm:px-10 sm:py-10 lg:pl-14 lg:pr-8 xl:pl-20 flex flex-col justify-center items-start">
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-br from-[#164e71] via-[#092a40] to-[#0a3338]" />
            {offer.isActive !== false && <div className="mb-5 inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-full bg-[#d6eeac] px-4 py-2 text-[#183d28] text-sm sm:text-base font-black leading-tight">
              <span>{seasonal ? 'Pongal Offer' : campaign}</span>
              {campaignDiscount > 0 && <span className="border-l border-[#183d28]/25 pl-3">{campaignDiscount}% OFF</span>}
            </div>}
            <h1 className="font-heading font-black text-[clamp(2.45rem,5.3vw,5.7rem)] tracking-[-.065em] leading-[1.04] text-white">
              Better sleep.<br /><span className="text-[#b7e77a]">Better mornings.</span>
            </h1>
            <p className="mt-4 sm:mt-6 max-w-md text-white/90 text-lg sm:text-xl xl:text-2xl font-semibold leading-snug">Premium mattresses, made for your comfort. Direct from our factory in Chennai.</p>
            <div className="mt-6 sm:mt-8 flex flex-wrap gap-3 items-center">
              <a href="#product-listing-section" className="inline-flex items-center justify-center rounded-full bg-[#c0e88b] text-[#0d3328] px-5 sm:px-7 py-3.5 sm:py-4 gap-3 text-base sm:text-lg font-black shadow-lg hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Shop mattresses <ArrowRight size={23} /></a>
            </div>
          </div>
          <div className="relative isolate aspect-[5/4] sm:aspect-[16/10] md:aspect-auto md:min-h-[490px] xl:min-h-[545px] overflow-hidden bg-[#dfded4] touch-pan-y"
            onTouchStart={e => { startX.current = e.touches[0].clientX; }}
            onTouchEnd={e => {
              const dx = startX.current === null ? 0 : e.changedTouches[0].clientX - startX.current;
              startX.current = null;
              if (Math.abs(dx) > 50) choose(active + (dx < 0 ? 1 : -1));
            }}>
            <Link href={'/product/' + current.slug} aria-label={'View ' + current.title} className="absolute inset-0">
              {slides.map((slide,i) => <Image key={slide.slug} src={slide.image} fill
                alt={i === active ? slide.title + ' mattress in a bedroom' : ''} sizes="(min-width:768px) 57vw, 100vw"
                priority={i === 0} className={'object-cover object-center motion-safe:transition-opacity motion-safe:duration-700 ' + (i === active ? 'opacity-100' : 'opacity-0')} />)}
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
            </Link>
            <div className="absolute left-3 right-3 bottom-3 sm:left-5 sm:right-5 sm:bottom-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <Link href={'/product/' + current.slug} aria-live={playing ? 'off' : 'polite'} className="w-fit max-w-full rounded-2xl bg-white/95 backdrop-blur-md px-4 sm:px-6 py-3 sm:py-4 shadow-xl">
                <div className="flex items-center gap-3 sm:gap-5">
                  <div>
                    <h2 className="font-heading font-black text-xl sm:text-2xl xl:text-3xl leading-tight tracking-tight"><ModelName name={current.title} /></h2>
                    <p className="mt-1 text-sm sm:text-base text-[#284a5c] font-semibold">{current.feel}</p>
                  </div>
                  <ArrowRight className="shrink-0 text-[#006eaf]" size={23} />
                </div>
              </Link>
              <div className="flex gap-2 self-end shrink-0">
                <button type="button" aria-label="Previous mattress" onClick={() => choose(active-1)} className="w-11 h-11 rounded-full bg-white text-[#092a40] grid place-items-center shadow-sm hover:bg-[#d6eeac]"><ChevronLeft size={23} /></button>
                <button type="button" aria-label={playing ? 'Pause slideshow' : 'Play slideshow'} onClick={() => setPlaying(!playing)}
                  className="w-11 h-11 rounded-full bg-white text-[#092a40] grid place-items-center shadow-sm hover:bg-[#d6eeac]">
                  {playing ? <Pause size={19} /> : <Play size={19} />}
                </button>
                <button type="button" aria-label="Next mattress" onClick={() => choose(active+1)} className="w-11 h-11 rounded-full bg-white text-[#092a40] grid place-items-center shadow-sm hover:bg-[#d6eeac]"><ChevronRight size={23} /></button>
              </div>
            </div>
          </div>
        </div>
        <div className="flex md:grid md:grid-cols-5 gap-2 md:gap-3 py-4 sm:py-5 overflow-x-auto snap-x snap-mandatory hide-scrollbar" aria-label="Choose featured mattress">
          {slides.map((slide,i) => <button key={slide.slug} type="button" onClick={() => choose(i)} aria-pressed={i === active}
            className={'snap-start shrink-0 min-w-[150px] md:min-w-0 flex items-center justify-start gap-3 py-3 px-3 rounded-2xl border-2 text-sm sm:text-base lg:text-lg font-extrabold text-left transition-colors ' + (i === active ? 'bg-[#edf6fc] border-[#0873b7] text-[#006eaf]' : 'bg-white border-[#e1e8e9] text-[#123449] hover:border-[#7cb93e]')}>
            <Image src={slide.image} width={68} height={52} sizes="68px" className="w-12 h-11 lg:w-16 lg:h-14 rounded-lg object-cover shrink-0" alt="" />
            <span className="leading-tight">{slide.title}</span>
          </button>)}
        </div>
      </div>
      <div className="bg-[#f1f6ed] border-y border-[#dee9d8]">
        <div className="max-w-[1200px] mx-auto flex items-center justify-center flex-wrap gap-x-5 gap-y-3 sm:gap-x-12 px-4 py-4 sm:py-5 text-sm sm:text-lg text-[#123449] font-extrabold">
          <span className="flex items-center gap-2"><CalendarCheck className="text-[#52851a]" size={23} />100 Days Free Trial</span>
          <span className="hidden sm:block h-6 border-l border-[#d0dfcd]" aria-hidden="true" />
          <span className="flex items-center gap-2"><Truck className="text-[#006eaf]" size={23} />Doorstep Delivery</span>
        </div>
      </div>
    </section>
  );
}
