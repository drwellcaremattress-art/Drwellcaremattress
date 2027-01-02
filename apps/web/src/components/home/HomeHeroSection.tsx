"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Truck, CalendarCheck, ListChecks } from 'lucide-react';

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
  const campaignDiscount = offer.festiveDiscount || offer.discountPercentage || (seasonal ? 40 : 0);
  return (
    <section className="pt-[76px] sm:pt-[100px] bg-white text-[#123449]" aria-label="Dr. Well Care sleep campaign">
      <div className="mx-auto max-w-[1650px] px-3 sm:px-6 lg:px-9">
        <div className="relative isolate overflow-hidden rounded-xl sm:rounded-2xl bg-[#f4eadc] min-h-[292px] sm:min-h-[330px] md:min-h-[370px] lg:min-h-[405px] xl:min-h-[435px] flex items-center border border-[#e5ded2]">
          <div className="absolute inset-y-0 right-0 w-[66%] md:w-full -z-20">
            <Image
              src="/images/sleep-campaign.webp"
              alt="A woman enjoying a peaceful morning in soft linens"
              fill priority sizes="(min-width:768px) 100vw, 66vw"
              className="object-cover object-[82%_42%] md:object-[center_10%]"
            />
          </div>
          <div aria-hidden="true" className="absolute inset-0 -z-10 md:hidden" style={{background:'linear-gradient(90deg,#f4eadc 0%,#f4eadc 27%,rgba(244,234,220,.95) 40%,rgba(244,234,220,.60) 53%,rgba(244,234,220,0) 75%)'}} />
          <div aria-hidden="true" className="hidden md:block absolute inset-0 -z-10" style={{background:'linear-gradient(90deg,rgba(248,241,231,.98) 0%,rgba(248,241,231,.88) 24%,rgba(248,241,231,.32) 46%,rgba(248,241,231,0) 63%)'}} />
          <div className="relative w-[75%] sm:w-[62%] md:w-[55%] xl:w-[48%] px-4 py-5 sm:px-8 sm:py-9 lg:pl-14 xl:pl-20">
            {offer.isActive !== false && (
              <p className="mb-2.5 md:mb-4 inline-flex items-center gap-1.5 rounded-full bg-[#e5eed9] border border-[#d6e5ca] px-3 py-1 text-[11px] sm:text-sm font-bold text-[#385f24]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#52851a]" aria-hidden="true" />
                {seasonal ? 'Pongal Offer' : campaign}
              </p>
            )}
            <h1 className="font-heading font-bold text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.12] tracking-[-.035em] text-[#102e42]">
              Rest well.<br /><span className="text-[#006eaf]">Live well.</span>
            </h1>
            {offer.isActive !== false && campaignDiscount > 0 ? (
              <p className="mt-3 sm:mt-4 font-heading text-[clamp(1.15rem,2vw,1.9rem)] leading-tight font-extrabold text-[#416d25]">Up to {campaignDiscount}% off</p>
            ) : (
              <p className="mt-3 sm:mt-4 text-sm sm:text-lg font-semibold text-[#416d25]">Direct from our factory.</p>
            )}
            <p className="hidden md:block mt-2 text-base font-medium text-[#304954] max-w-sm">Discover premium sleep comfort, direct from our factory.</p>
            <div className="mt-4 sm:mt-6 flex flex-wrap items-center gap-2 sm:gap-3">
              <a href="#product-listing-section" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#123449] px-3.5 py-2.5 sm:px-5 sm:py-3 font-bold text-white text-[13px] sm:text-base hover:bg-[#006eaf] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#006eaf]">
                Shop mattresses <ArrowRight size={17} aria-hidden="true" />
              </a>
              <Link href="/quiz" className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#123449] bg-white/75 px-3.5 py-2.5 sm:px-5 sm:py-3 font-bold text-[#123449] text-[13px] sm:text-base hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#006eaf]">
                <ListChecks size={17} aria-hidden="true" /> Find My Mattress
              </Link>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-3 sm:mt-4 bg-[#eef5e9] border-y border-[#dee9d8]">
        <div className="max-w-[1000px] mx-auto grid grid-cols-2 divide-x divide-[#d0dfcd] py-3 sm:py-4 text-[#123449]">
          <div className="flex items-center justify-center gap-2 sm:gap-3 px-2">
            <CalendarCheck className="shrink-0 text-[#52851a] w-5 h-5 sm:w-7 sm:h-7" aria-hidden="true" />
            <span className="text-[13px] sm:text-lg font-extrabold leading-snug">100 Days Free Trial</span>
          </div>
          <div className="flex items-center justify-center gap-2 sm:gap-3 px-2">
            <Truck className="shrink-0 text-[#006eaf] w-5 h-5 sm:w-7 sm:h-7" aria-hidden="true" />
            <span className="text-[13px] sm:text-lg font-extrabold leading-snug">Doorstep Delivery</span>
          </div>
        </div>
      </div>
    </section>
  );
}
