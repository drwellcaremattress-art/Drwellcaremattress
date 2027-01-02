"use client";

import { SocialVideos } from '@/components/home/SocialVideos';
import Image from 'next/image';
import { ProductListing } from '@/components/ui/ProductListing';
import { HomeHeroSection } from '@/components/home/HomeHeroSection';
import { ReviewsMarquee } from '@/components/home/ReviewsMarquee';
import { Activity, ShieldCheck, Award, CheckCircle2, Heart, Wind } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
  return (
    <div className="flex flex-col bg-white overflow-x-clip">
      <HomeHeroSection />
      <div id="product-listing-section" className="scroll-mt-28">
        <ProductListing showFilters={false} homeCollection />
      </div>
      <SocialVideos />
      <ReviewsMarquee />
      <section className="py-24 relative z-20 bg-[#0B1A2A]">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="relative rounded-[3rem] overflow-hidden bg-[#06101B] border border-white/10 p-8 md:p-16 lg:p-24 shadow-2xl"
          >
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#7cb93e]/10 rounded-full blur-[120px] mix-blend-screen pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-900/20 rounded-full blur-[120px] mix-blend-screen pointer-events-none" />

            <div className="flex flex-col gap-12 md:gap-16 relative z-10">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-center max-w-4xl mx-auto"
              >
                <div className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#7cb93e]/10 text-[#7cb93e] font-medium text-sm mb-6 border border-[#7cb93e]/20">
                  <CheckCircle2 className="w-4 h-4" />
                  The Wellcare Signature
                </div>
                <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
                  Experience the <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-[#7cb93e]">Wellcare</span> Difference.
                </h2>
                <p className="text-lg text-white/70 leading-relaxed font-body mb-8">
                  Our signature Wellcare technology is the culmination of years of biomechanical research. It actively adapts to your body's micro-movements, ensuring zero pressure points and deep, uninterrupted REM sleep.
                </p>

                <div className="flex justify-center gap-8 md:gap-16">
                  <div className="flex flex-col gap-2 items-center">
                    <span className="text-4xl md:text-5xl font-heading font-bold text-white">98%</span>
                    <span className="text-sm text-white/50">Reported better back health</span>
                  </div>
                  <div className="w-px bg-white/10" />
                  <div className="flex flex-col gap-2 items-center">
                    <span className="text-4xl md:text-5xl font-heading font-bold text-white">100%</span>
                    <span className="text-sm text-white/50">Non-toxic & certified</span>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1, type: "spring", bounce: 0.4 }}
                className="relative w-full group"
              >
                {/* Rectangular Border Animation Wrapper */}
                <motion.div
                  animate={{
                    boxShadow: [
                      "0px 0px 0px 0px rgba(124,185,62,0.1)",
                      "0px 0px 25px 5px rgba(124,185,62,0.6)",
                      "0px 0px 0px 0px rgba(124,185,62,0.1)"
                    ]
                  }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  className="bg-[#0B1A2A] border-[3px] border-[#7cb93e]/40 overflow-hidden relative z-20"
                >
                  <div className="relative w-full aspect-[16/9] sm:aspect-[21/9] md:aspect-[3/1] lg:aspect-[3.5/1] overflow-hidden">
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="absolute inset-0"
                    >
                      <Image src="/images/wellcare.png"
                        alt="Dr. Wellcare Mattress"
                        fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover object-center"
                      />
                    </motion.div>

                    {/* Floating animated label over image (hidden on mobile to keep background image clearly visible) */}
                    <motion.div
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                      className="hidden md:block absolute top-6 right-6 md:top-12 md:right-12 bg-[#06101B]/90 backdrop-blur-md border border-white/20 p-4 shadow-2xl z-30"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#7cb93e] flex items-center justify-center text-white shadow-[0_0_15px_rgba(124,185,62,0.5)]">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-white font-bold text-sm">Certified</p>
                          <p className="text-white/70 text-xs">Orthopaedic Tech</p>
                        </div>
                      </div>
                    </motion.div>

                    <div className="absolute inset-0 bg-gradient-to-t from-[#06101B] via-[#06101B]/20 to-transparent opacity-80 pointer-events-none" />
                  </div>

                  {/* Description Underneath Image */}
                  <div className="bg-[#06101B] p-8 md:p-12 relative z-30 border-t border-white/10">
                    <h3 className="text-2xl md:text-3xl font-bold font-heading text-white mb-8 flex items-center gap-3">
                      <CheckCircle2 className="w-8 h-8 text-[#7cb93e]" />
                      The Dr. Well Care Advantage
                    </h3>
                    <div className="grid md:grid-cols-3 gap-6 md:gap-8">
                      <motion.div whileHover={{ y: -5 }} className="bg-white/5 p-6 border border-white/5 transition-colors hover:border-[#7cb93e]/30">
                        <h4 className="text-[#7cb93e] font-bold mb-3 text-lg">Spinal Alignment</h4>
                        <p className="text-white/70 text-sm leading-relaxed">Targeted zones adapt to your body weight, keeping your spine naturally aligned throughout the night.</p>
                      </motion.div>
                      <motion.div whileHover={{ y: -5 }} className="bg-white/5 p-6 border border-white/5 transition-colors hover:border-[#7cb93e]/30">
                        <h4 className="text-[#7cb93e] font-bold mb-3 text-lg">Temperature Neutral</h4>
                        <p className="text-white/70 text-sm leading-relaxed">Advanced breathable materials dissipate heat, maintaining the perfect sleep climate.</p>
                      </motion.div>
                      <motion.div whileHover={{ y: -5 }} className="bg-white/5 p-6 border border-white/5 transition-colors hover:border-[#7cb93e]/30">
                        <h4 className="text-[#7cb93e] font-bold mb-3 text-lg">Pressure Relief</h4>
                        <p className="text-white/70 text-sm leading-relaxed">Distributes weight evenly to eliminate pressure points on hips and shoulders.</p>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Why Choose Dr Well Care (5-column Grid) */}
      <motion.section
        animate={{
          backgroundColor: ["#06101B", "#0B1A2A", "#06101B"]
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="py-24 relative overflow-hidden"
      >
        <div className="container mx-auto px-4 max-w-[1400px] relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-wider uppercase mb-2">
              Why Choose Dr Well Care Mattress?
            </h2>
            <motion.div
              animate={{ width: ["0%", "80px", "0%"] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="h-1 bg-[#7cb93e] mx-auto mt-4"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 lg:gap-12">
            {/* Item 1 */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="flex flex-col items-center text-center group"
            >
              <motion.div
                whileHover={{ rotateY: 180, scale: 1.1 }}
                transition={{ duration: 0.6 }}
                className="w-28 h-28 bg-[#3b82f6]/10 rounded-full flex items-center justify-center shadow-lg mb-6 border border-white/10 group-hover:border-[#3b82f6] group-hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] cursor-pointer"
              >
                <Activity className="w-12 h-12 text-[#3b82f6]" strokeWidth={1.5} />
              </motion.div>
              <h3 className="text-sm font-bold text-white mb-3 uppercase tracking-wide">Spinal Support</h3>
              <p className="text-sm text-white/70 leading-relaxed px-2">Ergonomic design that supports natural spinal alignment.</p>
            </motion.div>

            {/* Item 2 */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="flex flex-col items-center text-center group"
            >
              <motion.div
                whileHover={{ rotateY: 180, scale: 1.1 }}
                transition={{ duration: 0.6 }}
                className="w-28 h-28 bg-[#ef4444]/10 rounded-full flex items-center justify-center shadow-lg mb-6 border border-white/10 group-hover:border-[#ef4444] group-hover:shadow-[0_0_20px_rgba(239,68,68,0.3)] cursor-pointer"
              >
                <Heart className="w-12 h-12 text-[#ef4444]" strokeWidth={1.5} />
              </motion.div>
              <h3 className="text-sm font-bold text-white mb-3 uppercase tracking-wide">Premium Comfort</h3>
              <p className="text-sm text-white/70 leading-relaxed px-2">High-quality materials for a soft, luxurious feel.</p>
            </motion.div>

            {/* Item 3 */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="flex flex-col items-center text-center group"
            >
              <motion.div
                whileHover={{ rotateY: 180, scale: 1.1 }}
                transition={{ duration: 0.6 }}
                className="w-28 h-28 bg-[#0ea5e9]/10 rounded-full flex items-center justify-center shadow-lg mb-6 border border-white/10 group-hover:border-[#0ea5e9] group-hover:shadow-[0_0_20px_rgba(14,165,233,0.3)] cursor-pointer"
              >
                <Wind className="w-12 h-12 text-[#0ea5e9]" strokeWidth={1.5} />
              </motion.div>
              <h3 className="text-sm font-bold text-white mb-3 uppercase tracking-wide">Breathable Design</h3>
              <p className="text-sm text-white/70 leading-relaxed px-2">Advanced airflow technology keeps you cool and fresh.</p>
            </motion.div>

            {/* Item 4 */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="flex flex-col items-center text-center group"
            >
              <motion.div
                whileHover={{ rotateY: 180, scale: 1.1 }}
                transition={{ duration: 0.6 }}
                className="w-28 h-28 bg-[#7cb93e]/10 rounded-full flex items-center justify-center shadow-lg mb-6 border border-white/10 group-hover:border-[#7cb93e] group-hover:shadow-[0_0_20px_rgba(124,185,62,0.3)] cursor-pointer"
              >
                <ShieldCheck className="w-12 h-12 text-[#7cb93e]" strokeWidth={1.5} />
              </motion.div>
              <h3 className="text-sm font-bold text-white mb-3 uppercase tracking-wide">Durable & Reliable</h3>
              <p className="text-sm text-white/70 leading-relaxed px-2">Built to last with top-grade materials and craftsmanship.</p>
            </motion.div>

            {/* Item 5 */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="flex flex-col items-center text-center group"
            >
              <motion.div
                whileHover={{ rotateY: 180, scale: 1.1 }}
                transition={{ duration: 0.6 }}
                className="w-28 h-28 bg-[#eab308]/10 rounded-full flex items-center justify-center shadow-lg mb-6 border border-white/10 group-hover:border-[#eab308] group-hover:shadow-[0_0_20px_rgba(234,179,8,0.3)] cursor-pointer"
              >
                <Award className="w-12 h-12 text-[#eab308]" strokeWidth={1.5} />
              </motion.div>
              <h3 className="text-sm font-bold text-white mb-3 uppercase tracking-wide">Quality Assured</h3>
              <p className="text-sm text-white/70 leading-relaxed px-2">Rigorously tested to meet the highest quality standards.</p>
            </motion.div>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
