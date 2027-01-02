"use client";

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Play, Video, ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ImageGalleryProps {
  images: string[];
  videoUrl?: string | null;
  title?: string;
  badge?: string;
}

export const getVideoEmbedInfo = (url?: string | null) => {
  if (!url || typeof url !== 'string') return { type: null, embedUrl: null };
  const trimmed = url.trim();
  if (!trimmed) return { type: null, embedUrl: null };

  // YouTube (standard watch, youtu.be, embed, shorts)
  const ytMatch = trimmed.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/i);
  if (ytMatch && ytMatch[1]) {
    return {
      type: 'youtube' as const,
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`,
      videoId: ytMatch[1],
    };
  }

  // Vimeo
  const vimeoMatch = trimmed.match(/(?:vimeo\.com\/)(\d+)/i);
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      type: 'vimeo' as const,
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
      videoId: vimeoMatch[1],
    };
  }

  // Google Drive preview
  const gdriveMatch = trimmed.match(/drive\.google\.com\/file\/d\/([\w-]+)/i);
  if (gdriveMatch && gdriveMatch[1]) {
    return {
      type: 'iframe' as const,
      embedUrl: `https://drive.google.com/file/d/${gdriveMatch[1]}/preview`,
      videoId: gdriveMatch[1],
    };
  }

  // Direct video file (Cloudinary, local /videos/uploads, or MP4/WebM URL)
  return {
    type: 'video' as const,
    embedUrl: trimmed,
    videoId: null,
  };
};

export function ImageGallery({ images, videoUrl, title, badge }: ImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'image' | 'video'>('image');

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setActiveIndex(0);
    setViewMode('image');
  }, [images]);

  const videoInfo = getVideoEmbedInfo(videoUrl);
  const hasVideo = Boolean(videoInfo.type && videoInfo.embedUrl);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
    setViewMode('image');
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
    setViewMode('image');
  };

  const currentImage = images[activeIndex] || '/images/layers.png';

  return (
    <div className="flex flex-col gap-2.5 sm:gap-4 select-none">
      {/* ── Main Display Area ── */}
      <div
        className="relative w-full aspect-[4/3] bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 flex items-center justify-center transition-all"
      >
        {viewMode === 'video' && hasVideo ? (
          <div className="w-full h-full bg-black flex items-center justify-center relative">
            {videoInfo.type === 'youtube' || videoInfo.type === 'vimeo' || videoInfo.type === 'iframe' ? (
              <iframe
                src={videoInfo.embedUrl!}
                title={title || "Product Video"}
                className="w-full h-full rounded-2xl border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <video
                src={videoInfo.embedUrl!}
                controls
                autoPlay
                playsInline
                className="w-full h-full object-contain rounded-2xl"
              />
            )}
            <button
              onClick={() => setViewMode('image')}
              className="absolute top-4 right-4 bg-black/70 hover:bg-black/90 text-white backdrop-blur-md px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border border-white/20 shadow-lg z-20 cursor-pointer"
            >
              Back to Photos
            </button>
          </div>
        ) : (
          <>
            {/* Base 1x Image (Stays crisp and centered in place) */}
            <div
              className="relative w-full h-full flex items-center justify-center overflow-hidden"
              onTouchStart={({ touches }) => {
                swipeStart.current = touches.length === 1
                  ? { x: touches[0].clientX, y: touches[0].clientY }
                  : null;
              }}
              onTouchCancel={() => { swipeStart.current = null; }}
              onTouchEnd={({ changedTouches }) => {
                const start = swipeStart.current;
                swipeStart.current = null;
                const end = changedTouches[0];
                if (!start || !end || images.length < 2) return;
                const dx = end.clientX - start.x;
                const dy = end.clientY - start.y;
                if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy) * 1.5) return;
                setActiveIndex(i => (i + (dx < 0 ? 1 : -1) + images.length) % images.length);
              }}
            >
              <Image
                src={currentImage}
                alt={title || "Product Image"}
                fill
                sizes="(max-width: 1023px) 94vw, (max-width: 1536px) 56vw, 850px"
                className="object-contain pointer-events-none select-none"
                priority
              />
            </div>

            {/* In Stock Badge (Top-left) */}
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-gray-100 shadow-sm flex items-center gap-2 pointer-events-none z-20">
              <div className="w-2 h-2 rounded-full bg-[#7cb93e]"></div>
              <span className="text-sm font-extrabold text-[#0B1A2A] tracking-wide uppercase">
                {badge || 'In Stock'}
              </span>
            </div>

            {/* Expand Fullscreen Button (Top-right, matching reference image) */}
            <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxOpen(true);
                }}
                className="p-2 bg-white/90 hover:bg-white text-slate-700 hover:text-[#0682E4] rounded-xl border border-gray-200/90 shadow-sm backdrop-blur-sm transition-all hover:scale-105 active:scale-95 cursor-pointer"
                title="Fullscreen view"
              >
                <Maximize2 size={16} />
              </button>
            </div>

            {/* Left / Right Carousel Arrow Controls */}
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-slate-800 flex items-center justify-center shadow-lg border border-gray-200 backdrop-blur-sm transition-all hover:scale-110 active:scale-95 z-20"
                  aria-label="Previous image"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-slate-800 flex items-center justify-center shadow-lg border border-gray-200 backdrop-blur-sm transition-all hover:scale-110 active:scale-95 z-20"
                  aria-label="Next image"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}

            {/* Watch Video Floating Pill */}
            {hasVideo && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setViewMode('video');
                }}
                className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 bg-slate-900/85 hover:bg-slate-900 text-white backdrop-blur-md px-3 py-2 sm:px-4 sm:py-3 rounded-lg text-xs sm:text-base font-semibold flex items-center gap-2 shadow-lg transition-all hover:scale-105 active:scale-95 border border-white/10 group cursor-pointer z-20"
              >
                <div className="w-5 h-5 rounded-full bg-[#7cb93e] flex items-center justify-center text-[#0B1A2A]">
                  <Play className="w-3 h-3 fill-current translate-x-0.5" />
                </div>
                <span>Watch Product Video</span>
              </button>
            )}
          </>
        )}
      </div>

      {/* ── Thumbnails Rail (Photos + Video) ── */}
      <div className="flex gap-2 sm:gap-3 overflow-x-auto hide-scrollbar pb-1.5">
        {images.map((img, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              setActiveIndex(idx);
              setViewMode('image');

            }}
            className={`relative w-14 h-14 sm:w-24 sm:h-24 flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all ${viewMode === 'image' && activeIndex === idx
                ? 'border-[#0682E4] ring-2 ring-[#0682E4]/20 opacity-100 shadow-md'
                : 'border-transparent opacity-60 hover:opacity-100'
              } bg-gray-50`}
          >
            <Image
              src={img}
              alt={`Thumbnail ${idx + 1}`}
              fill
              sizes="88px"
              className="object-cover"
            />
          </button>
        ))}

        {/* Video Thumbnail Button */}
        {hasVideo && (
          <button
            type="button"
            onClick={() => {
              setViewMode('video');

            }}
            className={`relative w-14 h-14 sm:w-24 sm:h-24 flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all flex flex-col items-center justify-center bg-slate-900 text-white cursor-pointer ${viewMode === 'video'
                ? 'border-[#0682E4] ring-2 ring-[#0682E4]/40 opacity-100 shadow-md'
                : 'border-slate-800 opacity-75 hover:opacity-100'
              }`}
          >
            <div className="w-8 h-8 rounded-full bg-[#0682E4] flex items-center justify-center mb-1 shadow-md group-hover:scale-110 transition-transform">
              <Play className="w-4 h-4 text-white fill-current translate-x-0.5" />
            </div>
            <span className="text-[10px] sm:text-sm font-semibold tracking-wide uppercase text-slate-200">
              Video
            </span>
          </button>
        )}
      </div>

      {/* ── High-Resolution Fullscreen Lightbox Modal ── */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            onClick={() => setLightboxOpen(false)}
          >
            <div
              className="relative max-w-5xl w-full h-[85vh] flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative w-full h-full">
                <Image
                  src={currentImage}
                  alt={title || "Product Full Image"}
                  fill
                  className="object-contain"
                  quality={100}
                />
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="absolute top-4 right-4 p-2.5 rounded-full bg-white/20 hover:bg-white/40 text-white backdrop-blur-md border border-white/20 transition-all active:scale-95"
              >
                <X size={20} />
              </button>

              {/* Navigation in Lightbox */}
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/20 hover:bg-white/40 text-white backdrop-blur-md border border-white/20 transition-all hover:scale-110"
                  >
                    <ChevronLeft size={24} />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/20 hover:bg-white/40 text-white backdrop-blur-md border border-white/20 transition-all hover:scale-110"
                  >
                    <ChevronRight size={24} />
                  </button>
                </>
              )}

              {/* Caption */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 text-white text-xs px-4 py-2 rounded-full border border-white/10 backdrop-blur-md">
                {title || 'Dr.Well Care Mattress'} &bull; {activeIndex + 1} of {images.length}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
