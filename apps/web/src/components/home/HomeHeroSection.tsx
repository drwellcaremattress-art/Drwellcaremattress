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
    <section className="pt-[76px] sm:pt-[100px] text-[#102f42] bg-white" aria-label="Featured mattresses" aria-roledescription="carousel">
      <div className="max-w-[1650px] mx-auto px-3 sm:px-6 lg:px-9">
        <div className="grid overflow-hidden rounded-xl md:rounded-2xl border border-[#e4e5df] bg-[#f6f5ee] md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="relative isolate aspect-[16/10] sm:aspect-[2/1] md:aspect-auto md:min-h-[330px] lg:min-h-[400px] xl:min-h-[440px] overflow-hidden bg-[#dfded4] touch-pan-y"
            onTouchStart={e => { startX.current = e.touches[0].clientX; }}
            onTouchEnd={e => {
              const dx = startX.current === null ? 0 : e.changedTouches[0].clientX - startX.current;
              startX.current = null;
              if (Math.abs(dx) > 50) choose(active + (dx < 0 ? 1 : -1));
            }}>
            <Link href={'/product/' + current.slug} aria-label={'View ' + current.title} className="absolute inset-0">
              {slides.map((slide,i) => <Image key={slide.slug} src={slide.image} fill
                alt={i === active ? slide.title + ' mattress in a bedroom' : ''} sizes="(min-width:768px) 62vw, 100vw"
                priority={i === 0} className={'object-cover object-center motion-safe:transition-opacity motion-safe:duration-700 ' + (i === active ? 'opacity-100' : 'opacity-0')} />)}
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
            </Link>
            <Link href={'/product/' + current.slug} className="md:hidden absolute left-3 top-3 bg-white/95 rounded-md px-3 py-1.5 text-sm font-semibold text-[#123449] shadow-sm"><ModelName name={current.title} /></Link>
            <div className="absolute inset-x-3 bottom-3 sm:inset-x-5 sm:bottom-5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-2 backdrop-blur-sm" aria-label="Choose mattress slide">
                {slides.map((slide,i) => <button type="button" key={slide.slug} aria-label={'Show ' + slide.title} aria-pressed={i === active}
                  onClick={() => choose(i)} className={'rounded-full h-2 transition-all ' + (i === active ? 'w-6 bg-white' : 'w-2 bg-white/60 hover:bg-white')} />)}
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" aria-label="Previous mattress" onClick={() => choose(active-1)} className="w-9 h-9 rounded-full bg-white/95 text-[#123449] grid place-items-center hover:bg-[#e6f1d9]"><ChevronLeft size={19} /></button>
                <button type="button" aria-label={playing ? 'Pause slideshow' : 'Play slideshow'} onClick={() => setPlaying(!playing)} className="w-9 h-9 rounded-full bg-white/95 text-[#123449] grid place-items-center hover:bg-[#e6f1d9]">
                  {playing ? <Pause size={16} /> : <Play size={16} />}
                </button>
                <button type="button" aria-label="Next mattress" onClick={() => choose(active+1)} className="w-9 h-9 rounded-full bg-white/95 text-[#123449] grid place-items-center hover:bg-[#e6f1d9]"><ChevronRight size={19} /></button>
              </div>
            </div>
          </div>
          <div className="relative flex flex-col justify-center items-start px-4 py-4 sm:px-8 sm:py-8 lg:px-10 xl:px-14">
            {offer.isActive !== false && <div className="mb-2 md:mb-4 inline-flex items-center gap-2 rounded-md bg-[#e5eed9] px-2.5 py-1 text-xs sm:text-sm font-semibold text-[#315622]">
              <span className="h-2 w-2 rounded-full bg-[#7cb93e]" aria-hidden="true" />
              {seasonal ? 'Pongal Offer' : campaign}
            </div>}
            <h1 className="font-heading text-[clamp(1.45rem,3vw,2.65rem)] font-bold tracking-[-.035em] leading-[1.13] text-[#123449]">
              {offer.isActive !== false && campaignDiscount > 0 ? <><span className="hidden md:inline">Sleep better.<br /></span><span className="text-[#006eaf]">Up to {campaignDiscount}% off.</span></> : <>Sleep better.<br /><span className="text-[#006eaf]">Wake up refreshed.</span></>}
            </h1>
            <p className="hidden md:block mt-3 max-w-sm text-[15px] sm:text-base leading-relaxed text-[#49606a]">Premium comfort, direct from our factory. Find the mattress that suits your sleep.</p>
            <a href="#product-listing-section" className="mt-3 md:mt-5 inline-flex items-center justify-center rounded-lg bg-[#123449] text-white px-4 py-2.5 md:px-5 md:py-3 gap-2 text-sm sm:text-base font-semibold hover:bg-[#006eaf] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#006eaf]">Shop mattresses <ArrowRight size={18} /></a>
            <Link href={'/product/' + current.slug} aria-live={playing ? 'off' : 'polite'} className="hidden md:flex mt-5 pt-4 sm:mt-7 sm:pt-5 border-t border-[#d8ded4] w-full items-center justify-between gap-3 group">
              <div className="min-w-0">
                <p className="font-heading text-lg sm:text-xl font-bold tracking-tight"><ModelName name={current.title} /></p>
                <p className="mt-0.5 text-sm text-[#49606a]">{current.feel}</p>
              </div>
              <span className="shrink-0 flex items-center gap-1 text-sm font-semibold text-[#006eaf] group-hover:underline">View <ArrowRight size={16} /></span>
            </Link>
          </div>
        </div>
        <div className="hidden md:grid md:grid-cols-5 gap-2 md:gap-3 py-3 sm:py-4 overflow-x-auto snap-x snap-mandatory hide-scrollbar" aria-label="Choose featured mattress">
          {slides.map((slide,i) => <button key={slide.slug} type="button" onClick={() => choose(i)} aria-pressed={i === active}
            className={'snap-start shrink-0 min-w-[136px] md:min-w-0 flex items-center justify-start gap-2.5 p-2 rounded-lg border text-sm lg:text-[15px] font-semibold text-left transition-colors ' + (i === active ? 'bg-[#eef6fa] border-[#0873b7] text-[#006eaf]' : 'bg-white border-[#e1e8e9] text-[#123449] hover:border-[#7cb93e]')}>
            <Image src={slide.image} width={68} height={52} sizes="68px" className="w-12 h-10 lg:w-14 lg:h-11 rounded-md object-cover shrink-0" alt="" />
            <span className="leading-snug">{slide.title}</span>
          </button>)}
        </div>
      </div>
      <div className="mt-3 md:mt-0 bg-[#f1f6ed] border-y border-[#dee9d8]">
        <div className="max-w-[1200px] mx-auto flex items-center justify-center flex-wrap gap-x-4 gap-y-2 sm:gap-x-12 px-2 py-3 text-[12px] sm:text-base text-[#123449] font-semibold">
          <span className="flex items-center gap-2"><CalendarCheck className="text-[#52851a]" size={23} />100 Days Free Trial</span>
          <span className="hidden sm:block h-6 border-l border-[#d0dfcd]" aria-hidden="true" />
          <span className="flex items-center gap-2"><Truck className="text-[#006eaf]" size={23} />Doorstep Delivery</span>
        </div>
      </div>
    </section>
  );
}
