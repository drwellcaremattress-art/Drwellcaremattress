import { ArrowUpRight } from 'lucide-react';
import { Facebook, Instagram } from '@/components/ui/SocialIcons';

const reviews = [
  { id: 'DhiMiexPUib', title: 'Happy customers, happy sleep', duration: '42 sec', hosted: true },
  { id: 'DeKR_HfSjsf', title: 'Comfort you can feel', duration: '30 sec', hosted: false },
  { id: 'DdHHFIuSdDG', title: 'Real customers. Real experiences.', duration: '39 sec', hosted: false },
];

export function SocialVideos() {
  return (
    <section id="videos" className="bg-[#f1f5ef] text-[#10354b] scroll-mt-28">
      <div className="mx-auto max-w-6xl py-12 sm:py-20 px-5 sm:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between mb-8 sm:mb-12">
          <div>
            <p className="uppercase tracking-[.16em] font-extrabold text-[#16634c] text-sm">Customer reviews</p>
            <h2 className="font-heading font-black text-4xl lg:text-6xl tracking-tight leading-[1.08] mt-3">In their own words.</h2>
            <p className="text-lg font-semibold leading-relaxed mt-4 max-w-xl">Hear what our customers have to say about their Dr. Well Care mattress.</p>
          </div>
          <div className="flex flex-wrap gap-5 text-sm font-bold shrink-0">
            <a target="_blank" rel="noopener noreferrer" href="https://www.instagram.com/dr.well_care_mattress/" className="flex items-center gap-2 hover:underline"><Instagram size={19} /> Instagram</a>
            <a target="_blank" rel="noopener noreferrer" href="https://www.facebook.com/61575717764782/" className="flex items-center gap-2 hover:underline"><Facebook size={19} /> Facebook</a>
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
          {reviews.map((review) => (
            <article key={review.id} className="w-full max-w-[370px] mx-auto overflow-hidden rounded-3xl bg-white shadow-sm border border-[#10354b]/10">
              <div className="aspect-[9/16] bg-[#10354b] overflow-hidden">
                {review.hosted ? (
                  <video controls playsInline preload="none" poster="/stories/customer-review.jpg" aria-label={review.title}
                    className="w-full h-full object-contain" src="/stories/customer-review.mp4" />
                ) : (
                  <iframe src={`https://www.instagram.com/reel/${review.id}/embed/`} title={review.title}
                    className="w-full h-full border-0 bg-white" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
                )}
              </div>
              <div className="p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#16634c]">Customer review · {review.duration}</p>
                <h3 className="font-heading font-extrabold text-lg mt-2 min-h-[3rem]">{review.title}</h3>
                <a href={`https://www.instagram.com/reel/${review.id}/`} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-bold text-sm hover:underline mt-3">Watch on Instagram <ArrowUpRight size={16} /></a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
