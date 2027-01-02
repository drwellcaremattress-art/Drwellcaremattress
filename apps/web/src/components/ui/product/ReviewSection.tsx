"use client";

import React, { useEffect, useRef, useState } from 'react';
import { Star, CheckCircle, MessageSquare, Send, Sparkles, X, ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface Review {
  id: string;
  author: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verified: boolean;
  sizeBought?: string;
  likes: number;
  isUserSubmitted?: boolean;
}

interface ReviewSectionProps {
  productName: string;
  productSlug?: string;
  productCategory?: string;
}

export function ReviewSection({ productName, productSlug }: ReviewSectionProps) {
  const storageKey = productSlug ? `drwell_real_reviews_${productSlug}` : `drwell_real_reviews_${productName.replace(/\s+/g, '_').toLowerCase()}`;
  const [localReviews, setLocalReviews] = useState<Review[]>([]);
  const [published, setPublished] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [sizeBought, setSizeBought] = useState('King (78" × 72" × 8")');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      setLocalReviews(Array.isArray(saved) ? saved.filter((r: Review) => r.isUserSubmitted) : []);
    } catch { setLocalReviews([]); }
    let cancelled = false;
    setPublished([]);
    setLoadFailed(false);
    setLoading(!!productSlug);
    if (productSlug) {
      fetch(`/api/products/${encodeURIComponent(productSlug)}/reviews`, {cache: 'no-store'})
        .then(r => { if (!r.ok) throw Error('Review request failed'); return r.json(); })
        .then(data => {
          if (!cancelled) setPublished(Array.isArray(data) ? data.map(r => ({
            id: String(r._id), author: String(r.userName || 'Customer'),
            rating: Math.max(1, Math.min(5, Number(r.rating) || 0)),
            date: r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-IN') : '',
            title: String(r.title || ''), comment: String(r.comment || ''),
            verified: false, likes: 0,
          })) : []);
        })
        .catch(() => { if (!cancelled) setLoadFailed(true); })
        .finally(() => { if (!cancelled) setLoading(false); });
    }
    return () => { cancelled = true; };
  }, [storageKey, productSlug]);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !title.trim() || !comment.trim()) return;
    const newRev: Review = {
      id: `usr-${Date.now()}`, author: name.trim(), rating, date: 'Just now',
      title: title.trim(), comment: comment.trim(), verified: false, sizeBought,
      likes: 0, isUserSubmitted: true,
    };
    const updated = [newRev, ...localReviews];
    setLocalReviews(updated);
    try { localStorage.setItem(storageKey, JSON.stringify(updated)); } catch {}
    setSubmittedSuccess(true);
    setTimeout(() => {
      setSubmittedSuccess(false); setShowForm(false);
      setName(''); setTitle(''); setComment(''); setRating(5);
    }, 2000);
  };

  const reviews = [...localReviews, ...published];
  const average = published.length ? published.reduce((sum, r) => sum + r.rating, 0) / published.length : null;
  function move(direction: -1 | 1) {
    const el = track.current;
    if (!el) return;
    const step = (el.querySelector('article')?.getBoundingClientRect().width || el.clientWidth) + 16;
    el.scrollBy({left: step * direction, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  }

  return (
    <section className="mt-12 pt-10 sm:mt-20 sm:pt-16 border-t border-slate-200 text-[#123449]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div className="max-w-2xl">
          <h2 className="text-4xl sm:text-5xl font-heading font-black tracking-tight">Customer reviews</h2>
          <p className="text-slate-700 text-lg sm:text-xl font-semibold leading-relaxed mt-3">What customers say about {productName}.</p>
          {average !== null && <div className="flex items-center gap-2 mt-4 text-lg font-bold"><Star className="fill-amber-400 text-amber-400" size={24} />{average.toFixed(1)} / 5 <span className="font-medium text-slate-600">({published.length} {published.length === 1 ? 'review' : 'reviews'})</span></div>}
        </div>
        <button onClick={() => setShowForm(!showForm)} className="inline-flex w-fit items-center gap-2 px-6 py-4 rounded-2xl bg-[#123449] hover:bg-[#155e93] text-white text-lg font-extrabold transition-colors">
          <MessageSquare className="w-5 h-5" /> Write a review
        </button>
      </div>
      {/* 3. Review Submission Modal / Dropdown */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-10 overflow-hidden"
          >
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-300 shadow-xl relative">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-lg sm:text-xl font-heading font-bold text-[#0B1A2A] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    Write a Review for {productName}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">Write about your own experience. Reviews saved here are stored on this device.</p>
                </div>
                <button
                  onClick={() => setShowForm(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center font-bold text-slate-600 text-sm transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {submittedSuccess ? (
                <div className="p-8 text-center bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-800">
                  <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
                  <h4 className="text-base font-bold">Review saved</h4>
                  <p className="text-xs text-emerald-700 mt-1">Thank you for sharing your experience. Your review has been saved on this device.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-base font-bold text-slate-700 mb-1">Your Full Name</label>
                      <input
                        type="text"
                        required
                        placeholder="Enter your name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-base focus:outline-none focus:ring-2 focus:ring-[#0682E4]"
                      />
                    </div>

                    <div>
                      <label className="block text-base font-bold text-slate-700 mb-1">Rating</label>
                      <select
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-base focus:outline-none focus:ring-2 focus:ring-[#0682E4]"
                      >
                        <option value={5}>5 Stars - Excellent Comfort</option>
                        <option value={4}>4 Stars - Very Good</option>
                        <option value={3}>3 Stars - Average</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-base font-bold text-slate-700 mb-1">Purchased Size</label>
                      <select
                        value={sizeBought}
                        onChange={(e) => setSizeBought(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-base focus:outline-none focus:ring-2 focus:ring-[#0682E4]"
                      >
                        <option value='King (78" × 72" × 8")'>King (78" × 72" × 8")</option>
                        <option value='Queen (75" × 60" × 6")'>Queen (75" × 60" × 6")</option>
                        <option value='Double (75" × 48" × 6")'>Double (75" × 48" × 6")</option>
                        <option value='Single (72" × 36" × 5")'>Single (72" × 36" × 5")</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-base font-bold text-slate-700 mb-1">Review Headline</label>
                    <input
                      type="text"
                      required
                      placeholder="Enter review headline"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-base focus:outline-none focus:ring-2 focus:ring-[#0682E4]"
                    />
                  </div>

                  <div>
                    <label className="block text-base font-bold text-slate-700 mb-1">Detailed Feedback</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Enter your detailed review feedback..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-base focus:outline-none focus:ring-2 focus:ring-[#0682E4]"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-base font-bold hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-[#0682E4] hover:bg-[#0B1A2A] text-white text-base font-bold shadow-md flex items-center gap-2"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Save Review
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>


      {reviews.length > 0 ? <>
        <div className="flex justify-end gap-3 mb-4">
          <button type="button" aria-label="Previous written review" onClick={() => move(-1)} className="w-12 h-12 grid place-items-center rounded-full border-2 border-[#123449]"><ChevronLeft size={24} /></button>
          <button type="button" aria-label="Next written review" onClick={() => move(1)} className="w-12 h-12 grid place-items-center rounded-full bg-[#123449] text-white"><ChevronRight size={24} /></button>
        </div>
        <div ref={track} tabIndex={0} aria-label="Written reviews, scroll horizontally" className="flex items-stretch overflow-x-auto snap-x snap-mandatory hide-scrollbar gap-4 pb-3">
          {reviews.map(rev => (
            <article key={rev.id} className="snap-start shrink-0 w-[85%] sm:w-[46%] lg:w-[39%] max-w-[420px] p-6 rounded-3xl border border-[#dce6df] bg-[#f7faf7] flex flex-col gap-3">
              <div className="flex gap-1 text-amber-500" aria-label={rev.rating + ' out of 5 stars'}>{[1,2,3,4,5].map(n => <Star key={n} size={19} className={n <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-amber-200'} />)}</div>
              <h3 className="font-heading font-extrabold text-xl">{rev.title}</h3>
              <p className="text-base sm:text-lg leading-relaxed whitespace-pre-wrap break-words">{rev.comment}</p>
              <div className="mt-auto pt-4 border-t border-[#dce6df]">
                <p className="font-bold text-base">{rev.author}</p>
                {rev.sizeBought && <p className="text-sm font-medium text-slate-600">{rev.sizeBought}</p>}
                <p className="text-sm text-slate-600">{rev.isUserSubmitted ? 'Saved on this device' : rev.date}</p>
              </div>
            </article>
          ))}
        </div>
      </> : <p className="text-base sm:text-lg text-slate-600 mb-5">{loading ? 'Loading reviews…' : loadFailed ? 'Written reviews could not be loaded.' : 'No written reviews for this model yet.'}</p>}
      <a href="/#videos" className="inline-flex items-center gap-2 mt-5 rounded-full bg-[#e7f3dd] px-5 py-3 text-base font-extrabold text-[#28552b] hover:bg-[#d5eac5]">Watch customer review videos <ArrowUpRight size={20} /></a>
    </section>
  );
}
