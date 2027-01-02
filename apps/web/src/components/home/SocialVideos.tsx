import { ArrowUpRight } from 'lucide-react';
import { Facebook, Instagram } from '@/components/ui/SocialIcons';

const reels = ['DhnNwEOsgnG', 'DhiMiexPUib', 'DhVTnZZujeO'];

export function SocialVideos() {
  return (
    <section id="videos" className="bg-[#f2f5ef] text-[#10354b] scroll-mt-28">
      <div className="mx-auto max-w-[1480px] py-12 sm:py-16 px-4 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-5 mb-7">
          <h2 className="font-heading font-black text-3xl lg:text-5xl tracking-tight">Dr. Well Care in motion</h2>
          <div className="flex flex-wrap gap-5 text-sm font-bold">
            <a target="_blank" rel="noopener noreferrer" href="https://www.instagram.com/dr.well_care_mattress/" className="flex items-center gap-2 hover:underline"><Instagram size={19} /> Instagram</a>
            <a target="_blank" rel="noopener noreferrer" href="https://www.facebook.com/61575717764782/" className="flex items-center gap-2 hover:underline"><Facebook size={19} /> Facebook</a>
          </div>
        </div>
        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 min-[1400px]:grid min-[1400px]:grid-cols-4">
          <article className="shrink-0 w-[min(84vw,336px)] min-[1400px]:w-auto snap-start">
            <video controls playsInline preload="none" poster="/stories/customer-review.jpg" aria-label="Dr. Well Care customer review"
              className="w-full aspect-[9/16] rounded-2xl bg-[#10354b] object-contain" src="/stories/customer-review.mp4" />
            <h3 className="mt-3 font-bold">Customer review</h3>
          </article>
          {reels.map((id,i) => (
            <article key={id} className="shrink-0 w-[min(84vw,336px)] min-[1400px]:w-auto snap-start">
              <iframe src={'https://www.instagram.com/reel/' + id + '/embed/'} title={'Dr. Well Care Instagram reel ' + (i+1)}
                className="w-full aspect-[9/16] rounded-2xl bg-white border-0" loading="lazy"
                allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
              <a href={'https://www.instagram.com/dr.well_care_mattress/reel/' + id + '/'} target="_blank" rel="noopener noreferrer"
                className="mt-3 flex items-center gap-2 font-bold hover:underline">Watch on Instagram <ArrowUpRight size={16} /></a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
