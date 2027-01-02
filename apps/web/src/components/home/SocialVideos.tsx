import { ArrowUpRight } from 'lucide-react';
import { Facebook, Instagram } from '@/components/ui/SocialIcons';

export function SocialVideos() {
  return (
    <section id="videos" className="bg-[#f1f5ef] text-[#10354b] scroll-mt-28">
      <div className="mx-auto max-w-5xl py-10 sm:py-16 px-6 grid md:grid-cols-[1fr_335px] items-center gap-8 md:gap-16">
        <div>
          <p className="uppercase tracking-[.16em] font-extrabold text-[#16634c] text-sm">Customer review</p>
          <h2 className="font-heading font-black text-4xl lg:text-6xl tracking-tight leading-[1.08] mt-4">In their own words</h2>
          <p className="text-lg font-semibold leading-relaxed my-5 max-w-md">Hear from our customers and take a look inside our mattress workshop.</p>
          <a href="https://www.instagram.com/dr.well_care_mattress/reel/DhiMiexPUib/" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-3 font-bold bg-[#10354b] px-5 py-3 rounded-full text-white">Watch on Instagram <ArrowUpRight size={18} /></a>
          <div className="flex flex-wrap gap-5 text-sm font-bold mt-7">
            <a target="_blank" rel="noopener noreferrer" href="https://www.instagram.com/dr.well_care_mattress/" className="flex items-center gap-2 hover:underline"><Instagram size={19} /> Instagram</a>
            <a target="_blank" rel="noopener noreferrer" href="https://www.facebook.com/61575717764782/" className="flex items-center gap-2 hover:underline"><Facebook size={19} /> Facebook</a>
          </div>
        </div>
        <video controls playsInline preload="none" poster="/stories/customer-review.jpg" aria-label="Dr. Well Care customer review"
          className="w-full max-w-[335px] mx-auto aspect-[9/16] rounded-3xl bg-[#10354b] object-contain shadow-lg" src="/stories/customer-review.mp4" />
      </div>
    </section>
  );
}
