"use client";

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Play, Pause } from 'lucide-react';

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

const DEFAULT_SLIDES: HeroSlide[] = [
  { image: 'https://res.cloudinary.com/m1dy2af4/image/upload/v1797773081/file_awqwzh.webp' },
];

const DEFAULT_OFFER: LiveOfferData = {
  title: 'Pongal Offer',
  mainBannerSlides: DEFAULT_SLIDES,

  showcaseCardImage: '/images/products/ecolatex-6.jpeg',
  showcaseCardVideoUrl: 'https://res.cloudinary.com/m1dy2af4/video/upload/v1795432402/file_zgloe9.mp4',
  showcaseCardTitle: 'DR wellcare',
  showcaseCardBrand: 'Dr. Well Care Mattress',
  showcaseCardLinkUrl: '/collections',
};

// Helper: parse YouTube or standard video embed url
function getEmbedUrl(url: string): { type: 'youtube' | 'video' | 'none'; src: string } {
  if (!url) return { type: 'none', src: '' };
  const trimmed = url.trim();

  // YouTube match
  const ytMatch = trimmed.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  if (ytMatch && ytMatch[1]) {
    return {
      type: 'youtube',
      src: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0&modestbranding=1`,
    };
  }

  // Vimeo match
  const vimeoMatch = trimmed.match(/(?:vimeo\.com\/)(\d+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      type: 'youtube',
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
    };
  }

  // Direct video file (.mp4, .webm, or uploaded URL)
  return { type: 'video', src: trimmed };
}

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

  const film = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [showFilm, setShowFilm] = useState(false);
  const video = getEmbedUrl(offer.showcaseCardVideoUrl || '');
  const hasFilm = video.type === 'video';
  const photo = offer.mainBannerSlides?.[0]?.image || offer.mainBannerImage || DEFAULT_SLIDES[0].image;
  const campaign = offer.festiveBadgeTitle || offer.title || '';

  useEffect(() => {
    setPaused(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (!hasFilm || paused || showFilm) return;
    const timer = window.setTimeout(() => {
      film.current?.play().catch(() => setPaused(true));
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [paused, showFilm, hasFilm, video.src]);

  function togglePlayback() {
    if (!paused) film.current?.pause();
    else if (showFilm) film.current?.play().catch(() => setPaused(true));
    setPaused(!paused);
  }

  return (
    <section aria-label="Dr. Well Care mattresses" className="w-full pt-24 sm:pt-28 pb-6">
      <style>{`.dw-hero{position:relative;isolation:isolate;overflow:hidden;background:#fff2df;height:clamp(360px,43vw,680px);width:100%;display:flex;align-items:center;color:#112e48}
.dw-main{display:flex;align-items:center;width:100%;height:100%}
.dw-scene,.dw-film,.dw-fade{position:absolute;inset:0;pointer-events:none}
.dw-scene img{object-fit:cover;object-position:50% 58%}
.dw-film{left:32%;width:68%;height:100%;object-fit:cover;opacity:0;transition:opacity .85s ease}
.dw-film.show-film{opacity:1}
.dw-fade{background:linear-gradient(90deg,#fff2df 0%,#fff2df 33%,rgba(255,242,223,.98) 35%,transparent 51%)}
.dw-copy{position:relative;display:flex;align-items:center;flex-direction:column;width:39%;gap:clamp(9px,1.2vw,22px)}
.dw-copy img{width:clamp(68px,7.8vw,138px);height:auto;mix-blend-mode:multiply}
.dw-copy h1{font:700 clamp(36px,4.6vw,78px)/1.06 Georgia,serif;letter-spacing:-.045em;text-align:center;margin:0;color:#842337}
.dw-copy h1 strong{display:block;font:900 clamp(58px,7.6vw,128px)/1.08 Arial,sans-serif;letter-spacing:-.065em;color:#ac4210;white-space:nowrap}
.dw-copy h1 span{font-size:.54em;letter-spacing:-.045em}
.dw-action{display:inline-flex;align-items:center;gap:10px;background:#0c3659;color:white;border-radius:40px;font-size:clamp(14px,1.2vw,20px);padding:.85em 1.35em;font-weight:700;margin-top:6px}
.dw-action:hover{background:#155987}
.dw-pause{position:absolute;bottom:16px;right:100px;display:grid;place-items:center;width:40px;height:40px;background:#132c45cc;color:white;border-radius:50%}
.dw-copy h1{animation:dw-rise .8s ease-out}
@keyframes dw-rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:767px){
.dw-main{align-items:flex-start}
.dw-hero{height:calc(228px + 75vw);align-items:flex-start}
.dw-scene{top:auto;height:82vw;width:163%;left:auto;right:0}
.dw-film{top:auto;left:0;height:78vw;width:100%}
.dw-fade{background:linear-gradient(#fff2df 0px,#fff2df 228px,transparent calc(228px + 13vw))}
.dw-copy{width:100%;padding-top:8px;gap:5px}
.dw-copy img{width:60px}
.dw-copy h1{font-size:clamp(28px,8vw,36px);line-height:1.06}
.dw-copy h1 strong{font-size:clamp(46px,13vw,60px)}
.dw-action{margin-top:0;font-size:14px}
.dw-pause{right:auto;left:14px;bottom:12px}
}
@media(prefers-reduced-motion:reduce){.dw-copy h1{animation:none}.dw-film{transition:none}}`}</style>
      <div className="dw-hero">
        <Link href="/collections" className="dw-main" aria-label="Explore All Mattresses">
        <div className="dw-scene">
          <Image src={photo} alt="" fill priority sizes="(max-width: 767px) 163vw, 100vw" />
        </div>
        {hasFilm && (
          <video ref={film} src={video.src} muted playsInline preload="metadata"
            aria-hidden="true" className={showFilm ? 'dw-film show-film' : 'dw-film'}
            onPlaying={() => setShowFilm(true)}
            onEnded={() => setShowFilm(false)}
            onError={() => setShowFilm(false)} />
        )}
        <div className="dw-fade" />
        <div className="dw-copy">
          <Image src="/images/logo.png" alt="Dr. Well Care" width={135} height={115} priority />
          <h1>{/new\s*year|pongal/i.test(campaign) ? <>Pongal Offer<strong>40% <span>OFF</span></strong></> : campaign || 'Our Mattresses'}</h1>
          <span className="dw-action">
            Explore All Mattresses <ArrowRight aria-hidden="true" size={18} />
          </span>
        </div>
        </Link>
        {hasFilm && (
          <button type="button" className="dw-pause" onClick={togglePlayback}
            aria-label={paused ? 'Play banner' : 'Pause banner'}>
            {paused ? <Play size={17} /> : <Pause size={17} />}
          </button>
        )}
      </div>
    </section>
  );
}
