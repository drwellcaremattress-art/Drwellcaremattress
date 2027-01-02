"use client";

import { useRef } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Facebook, Instagram } from '@/components/ui/SocialIcons';

const reviews = [
  { id: 'DhiMiexPUib', title: 'Happy customers, happy sleep', duration: '42 sec', hosted: true },
  { id: 'DeKR_HfSjsf', title: 'Comfort you can feel', duration: '30 sec', hosted: false },
  { id: 'DdHHFIuSdDG', title: 'Real customers. Real experiences.', duration: '39 sec', hosted: false },
];

export function SocialVideos() {
  const track = useRef<HTMLDivElement>(null);
  function move(direction: -1 | 1) {
    const el = track.current;
    if (!el) return;
    const first = el.querySelector('article');
    const step = (first?.getBoundingClientRect().width || el.clientWidth) + 16;
    const end = el.scrollWidth - el.clientWidth;
    const goTo = direction === 1 && el.scrollLeft >= end - 5 ? 0 :
      direction === -1 && el.scrollLeft <= 5 ? end : el.scrollLeft + direction * step;
    el.scrollTo({left: goTo, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  }
  return (
    <section id="videos" className="bg-[#edf4ed] text-[#10354b] scroll-mt-28 overflow-hidden">
      <div className="max-w-[1450px] mx-auto py-12 sm:py-20 px-5 sm:px-8 lg:px-12 grid lg:grid-cols-[minmax(220px,.34fr)_minmax(0,1fr)] gap-8 lg:gap-12 items-center">
        <div>
          <p className="font-extrabold text-base text-[#16634c]">Customer reviews</p>
          <h2 className="font-heading font-black text-4xl lg:text-5xl xl:text-6xl tracking-[-.05em] leading-[1.06] mt-3">Hear from our customers.</h2>
          <p className="text-lg sm:text-xl font-semibold leading-relaxed mt-4 max-w-lg">Real experiences, in their own words.</p>
          <div className="flex items-center gap-3 mt-6">
            <button type="button" onClick={() => move(-1)} aria-label="Previous customer review" className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-[#10354b] grid place-items-center hover:bg-white"><ChevronLeft size={27} /></button>
            <button type="button" onClick={() => move(1)} aria-label="Next customer review" className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#10354b] text-white grid place-items-center hover:bg-[#155e93]"><ChevronRight size={27} /></button>
            <span className="text-sm font-bold text-[#416273]">Swipe to explore</span>
          </div>
          <div className="flex flex-wrap gap-5 text-base font-bold mt-7">
            <a target="_blank" rel="noopener noreferrer" href="https://www.instagram.com/dr.well_care_mattress/" className="flex items-center gap-2 hover:underline"><Instagram size={21} /> Instagram</a>
            <a target="_blank" rel="noopener noreferrer" href="https://www.facebook.com/61575717764782/" className="flex items-center gap-2 hover:underline"><Facebook size={21} /> Facebook</a>
          </div>
        </div>
        <div ref={track} tabIndex={0} aria-label="Customer review videos, scroll horizontally" className="min-w-0 flex items-stretch gap-4 overflow-x-auto snap-x snap-mandatory hide-scrollbar pb-3 focus-visible:outline focus-visible:outline-[#0873b7]">
          {reviews.map((review) => (
            <article key={review.id} className="snap-start shrink-0 w-[82%] sm:w-[46%] lg:w-[40%] max-w-[340px] overflow-hidden rounded-3xl bg-white shadow-sm border border-[#10354b]/10 flex flex-col">
              <div className="aspect-[9/16] bg-[#10354b] overflow-hidden">
                {review.hosted ? (
                  <video controls playsInline preload="none" poster="/stories/customer-review.jpg" aria-label={review.title}
                    className="w-full h-full object-contain" src="/stories/customer-review.mp4" />
                ) : (
                  <iframe src={`https://www.instagram.com/reel/${review.id}/embed/`} title={review.title}
                    className="w-full h-full border-0 bg-white" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
                )}
              </div>
              <div className="p-5 flex flex-col flex-1">
                <p className="text-sm font-bold text-[#16634c]">Customer review · {review.duration}</p>
                <h3 className="font-heading font-extrabold text-xl sm:text-2xl leading-tight mt-2 mb-4">{review.title}</h3>
                <a href={`https://www.instagram.com/reel/${review.id}/`} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-bold text-base hover:underline mt-auto">Watch on Instagram <ArrowUpRight size={19} /></a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
