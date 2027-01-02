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
            <a
              href="https://wa.me/919962705879?text=Hi%20Dr.%20Well%20Care%2C%20please%20share%20the%20Pongal%20Offer%20details."
              aria-label="Ask Dr. Well Care about the Pongal Offer on WhatsApp"
              className="relative flex-1 rounded-3xl overflow-hidden bg-[#651229] aspect-[2/1] lg:aspect-auto shadow-lg"
            >
              <video
                autoPlay muted loop playsInline aria-hidden="true"
                className="absolute inset-0 w-full h-full object-contain"
                src="data:video/mp4;base64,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"
              />
            </a>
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
