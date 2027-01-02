"use client";

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Play, X, Check, ExternalLink, ArrowRight, Flame, Volume2, VolumeX } from 'lucide-react';
import { FestivalSaleBadge } from './FestivalSaleBadge';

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
  {
    image: 'https://res.cloudinary.com/m1dy2af4/image/upload/v1795433967/file_i4tgbw.jpg',
    alt: 'Enhance Your Bedroom with Orthopaedic Comfort',
    link: '/collections?type=Luxury+HR+Series',
  },
  {
    image: 'https://res.cloudinary.com/m1dy2af4/image/upload/v1795433980/file_crx7d3.jpg',
    alt: 'Banner Slide 2',
    link: '/collections?type=Bonded+Series',
  },
  {
    image: 'https://res.cloudinary.com/m1dy2af4/image/upload/v1795433989/file_wb1t9v.jpg',
    alt: 'Banner Slide 3',
    link: '/collections',
  },
];

const DEFAULT_OFFER: LiveOfferData = {
  title: 'New Year SALE',
  discountPercentage: 40,
  couponCode: 'CHRISTMAS & NEWYEAR 27',
  subtitle: 'Festival Special Offer',
  linkUrl: '/collections',
  isActive: true,

  festiveCardImage: 'https://res.cloudinary.com/m1dy2af4/image/upload/v1795432683/file_jggz4d.jpg',
  festiveBadgeTitle: 'New Year SALE',
  festiveDiscount: 40,
  festiveCouponCode: 'CHRISTMAS & NEWYEAR 27',
  festiveLinkUrl: '/collections',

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
  const [currentSlide, setCurrentSlide] = useState(0);
  const [copied, setCopied] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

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

  const slides: HeroSlide[] =
    offer.mainBannerSlides && offer.mainBannerSlides.length > 0
      ? offer.mainBannerSlides
      : DEFAULT_SLIDES;

  // Auto carousel rotation - increased speed lightly (3600ms instead of 5500ms)
  useEffect(() => {
    if (slides.length <= 1 || isHovered) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 3600);
    return () => clearInterval(interval);
  }, [slides.length, isHovered]);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentSlide((prev) => (prev > 0 ? prev - 1 : slides.length - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentSlide((prev) => (prev < slides.length - 1 ? prev + 1 : 0));
  };

  const handleCopyCode = (e: React.MouseEvent) => {
    e.stopPropagation();
    const code = offer.festiveCouponCode || offer.couponCode || 'FESTIVAL25';
    if (code) {
      navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handlePlayVideo = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (offer.showcaseCardVideoUrl) {
      setIsVideoModalOpen(true);
    } else {
      // If no video set, navigate to showcase link
      window.location.href = offer.showcaseCardLinkUrl || '/collections';
    }
  };

  const activeVideo = getEmbedUrl(offer.showcaseCardVideoUrl || '');
  const activeSlide = slides[currentSlide] || slides[0];
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const toggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (videoRef.current) {
      const nextMuted = !videoRef.current.muted;
      videoRef.current.muted = nextMuted;
      setIsMuted(nextMuted);
    } else {
      setIsMuted((prev) => !prev);
    }
  };

  return (
    <section className="relative w-full pt-24 sm:pt-28 pb-6 px-3 sm:px-6 xl:px-8 max-w-[1720px] mx-auto select-none overflow-hidden">
      {/* ── Ambient Luxury Glows Behind the Hero ── */}
      <div className="absolute top-10 left-1/4 -translate-x-1/2 w-[700px] h-[450px] bg-gradient-to-tr from-sky-400/15 via-blue-500/10 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-16 right-10 w-[600px] h-[450px] bg-gradient-to-bl from-amber-400/15 via-emerald-400/10 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Toast Notification when customer clicks festive offer card */}
      {copied && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] bg-neutral-950 text-amber-300 font-extrabold text-xs px-4 py-2.5 rounded-full shadow-2xl border border-amber-400 flex items-center gap-2 animate-bounce">
          <Check size={14} className="text-emerald-400 stroke-[3]" />
          Festival Coupon &ldquo;{offer.festiveCouponCode || offer.couponCode}&rdquo; Copied! (Flat{' '}
          {offer.festiveDiscount || offer.discountPercentage}% OFF)
        </div>
      )}

      {/* ── 3-Section Hero Showcase Grid (Balanced Height ~540px to 570px) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch lg:min-h-[540px] xl:min-h-[570px]">
        {/* ── LEFT COLUMN: Main Bedroom Hero Carousel (~62% width) ── */}
        <div
          className="lg:col-span-7 xl:col-span-8 relative w-full min-h-[240px] sm:min-h-[340px] lg:min-h-[540px] rounded-3xl overflow-hidden shadow-[0_20px_50px_-15px_rgba(15,23,42,0.12),0_0_1px_1px_rgba(0,0,0,0.05)] border border-slate-200/80 bg-white aspect-[3/2] group"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <Link href={activeSlide.link || '/collections'} className="absolute inset-0 block w-full h-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide}
                initial={{ opacity: 0.8, scale: 1.01 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.8 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="absolute inset-0 w-full h-full bg-white flex items-center justify-center"
              >
                <Image
                  src={activeSlide.image || '/images/hero_banner_bedroom.png'}
                  alt={activeSlide.alt || 'Dr. Well Care Mattress Collection'}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 65vw"
                  className="object-contain object-center transition-transform duration-700 group-hover:scale-[1.01]"
                />
              </motion.div>
            </AnimatePresence>
          </Link>

          {/* Carousel Left Arrow Navigation */}
          {slides.length > 1 && (
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-lg flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 hover:scale-110 active:scale-95 z-20 cursor-pointer"
              aria-label="Previous slide"
            >
              <ChevronLeft size={22} className="stroke-[2.5]" />
            </button>
          )}

          {/* Carousel Right Arrow Navigation */}
          {slides.length > 1 && (
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-lg flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 hover:scale-110 active:scale-95 z-20 cursor-pointer"
              aria-label="Next slide"
            >
              <ChevronRight size={22} className="stroke-[2.5]" />
            </button>
          )}

          {/* Slide Indicator Dots */}
          {slides.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20 bg-black/30 backdrop-blur-md px-3.5 py-1.5 rounded-full">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    setCurrentSlide(idx);
                  }}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    idx === currentSlide ? 'w-7 bg-[#6CB50E]' : 'w-2.5 bg-white/70 hover:bg-white'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* ── RIGHT COLUMN: Stacked Cards (~38% width, exactly matching left height) ── */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-4 lg:gap-5">
          {/* Replace the old New Year creative until the next admin campaign. */}
          {/new\s*year/i.test(offer.festiveBadgeTitle || offer.title || '') ? (
            <Link
              href="/collections"
              aria-label="Pongal Offer – View all Dr. Well Care mattresses"
              className="relative flex-1 rounded-3xl overflow-hidden bg-[#651229] aspect-[2/1] lg:aspect-auto shadow-lg"
            >
              <video
                autoPlay muted loop playsInline aria-hidden="true"
                className="absolute inset-0 w-full h-full object-contain"
                src="data:video/mp4;base64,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"
              />
              <Image
                src="/images/logo.png"
                alt="Dr. Well Care"
                width={135}
                height={115}
                className="absolute left-1/2 top-[6%] h-[28%] w-auto -translate-x-1/2 rounded-xl bg-white p-1 object-contain"
              />
            </Link>
          ) : (
          <div className="relative flex-1 rounded-3xl overflow-hidden shadow-[0_15px_35px_-12px_rgba(245,158,11,0.18),0_0_1px_1px_rgba(245,158,11,0.15)] border border-amber-200/80 bg-[#fdfbf7] aspect-[16/9] sm:aspect-[16/7] lg:aspect-auto min-h-[180px] sm:min-h-0 flex items-center justify-between p-3.5 sm:p-6 group transition-all duration-300 hover:shadow-[0_22px_45px_-10px_rgba(245,158,11,0.25)]">
            {/* Background Image of Room with Recliner */}
            <div className="absolute inset-0 z-0">
              <Image
                src={offer.festiveCardImage || 'https://res.cloudinary.com/m1dy2af4/image/upload/v1795244625/file_gxwthh.png'}
                alt="Big Festival Sale Mattress"
                fill
                sizes="(max-width: 1024px) 100vw, 35vw"
                className="object-cover object-left transition-transform duration-500 group-hover:scale-[1.01]"
                priority
              />
            </div>

            {/* Top-Left Festive Privilege Badge (hidden on mobile) */}
            <div className="hidden sm:flex absolute top-3 left-3 sm:top-4 sm:left-4 z-10 items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/90 backdrop-blur-md text-white text-[11px] font-black tracking-wide shadow-sm pointer-events-none">
              <Flame size={13} className="text-yellow-200 fill-yellow-200" />
              <span>LIMITED FESTIVAL SPECIAL</span>
            </div>

            {/* Clickable link over background */}
            <Link
              href={offer.festiveLinkUrl || offer.linkUrl || '/collections'}
              className="absolute inset-0 z-10"
              title="Shop Festival Sale"
            />

            {/* Dynamic Festival Badge Overlay (Positioned on the right side) */}
            <div
              onClick={handleCopyCode}
              className="relative z-20 ml-auto cursor-pointer hover:scale-105 active:scale-95 transition-transform"
              title={`Click to copy coupon code: ${offer.festiveCouponCode || offer.couponCode || 'FESTIVAL25'}`}
            >
              <FestivalSaleBadge
                title={offer.festiveBadgeTitle || offer.title || 'BIG Festival SALE'}
                discountPercentage={offer.festiveDiscount || offer.discountPercentage || 25}
                couponCode={offer.festiveCouponCode || offer.couponCode || 'FESTIVAL25'}
              />
            </div>
          </div>
          )}

          {/* 2. Bottom Card: Direct Video Showcase (Runs Directly in the Card) */}
          <div className="relative flex-1 rounded-3xl overflow-hidden shadow-[0_15px_35px_-12px_rgba(0,0,0,0.25),0_0_1px_1px_rgba(255,255,255,0.08)] border border-slate-800 bg-black aspect-[16/8] sm:aspect-[16/7] lg:aspect-auto flex items-center justify-center group transition-all duration-300 hover:shadow-[0_22px_45px_-10px_rgba(0,0,0,0.35)]">
            {offer.showcaseCardVideoUrl ? (
              activeVideo.type === 'youtube' ? (
                <iframe
                  src={activeVideo.src}
                  title={offer.showcaseCardTitle || 'Showcase Video'}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0 object-cover"
                />
              ) : (
                <>
                  <video
                    ref={videoRef}
                    key={offer.showcaseCardVideoUrl}
                    src={offer.showcaseCardVideoUrl}
                    autoPlay
                    loop
                    muted={isMuted}
                    playsInline
                    className="w-full h-full object-cover"
                  />

                  {/* Sound Toggle Button (Bottom-Right) */}
                  <button
                    type="button"
                    onClick={toggleSound}
                    className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/75 hover:bg-black/95 backdrop-blur-md border border-white/20 text-white text-xs font-bold shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
                    title={isMuted ? 'Click to unmute video audio' : 'Click to mute'}
                  >
                    {isMuted ? (
                      <>
                        <VolumeX size={14} className="text-white/70" />
                        <span>Tap for Sound</span>
                      </>
                    ) : (
                      <>
                        <Volume2 size={14} className="text-emerald-400" />
                        <span className="text-emerald-300">Sound ON</span>
                      </>
                    )}
                  </button>
                </>
              )
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-4 text-white/70">
                <p className="text-xs font-bold text-white">Dr. Well Care Video Showcase</p>
                <p className="text-[11px] text-white/50">Upload an MP4 video in Admin to play it directly here</p>
              </div>
            )}

            {/* Live Showcase Tag (Top-Left, hidden on mobile) */}
            <div className="hidden sm:flex absolute top-3 left-3 z-10 items-center gap-1.5 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 pointer-events-none">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <p className="text-[10px] sm:text-[11px] font-black text-white tracking-wide uppercase">
                {offer.showcaseCardTitle || 'DR. WELL CARE LAB · LIVE DEMO'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── VIDEO MODAL ── */}
      <AnimatePresence>
        {isVideoModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsVideoModalOpen(false)}
            className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl bg-black rounded-3xl overflow-hidden shadow-2xl border border-white/20 aspect-video flex items-center justify-center"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setIsVideoModalOpen(false)}
                className="absolute top-4 right-4 z-30 w-10 h-10 rounded-full bg-black/70 hover:bg-black text-white border border-white/30 flex items-center justify-center transition-all hover:scale-110"
                aria-label="Close video"
              >
                <X size={20} />
              </button>

              {/* Video Player */}
              {activeVideo.type === 'youtube' ? (
                <iframe
                  src={activeVideo.src}
                  title={offer.showcaseCardTitle || 'Product Video'}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : activeVideo.type === 'video' ? (
                <video
                  src={activeVideo.src}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-center text-white p-6">
                  <p className="text-lg font-bold mb-2">No video link specified</p>
                  <p className="text-xs text-white/60 mb-4">You can set a YouTube link or upload a video in Admin.</p>
                  <Link
                    href={offer.showcaseCardLinkUrl || '/collections'}
                    onClick={() => setIsVideoModalOpen(false)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0682E4] text-white text-xs font-bold"
                  >
                    Explore Collection <ExternalLink size={14} />
                  </Link>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
