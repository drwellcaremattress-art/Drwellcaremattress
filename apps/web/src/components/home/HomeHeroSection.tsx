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
