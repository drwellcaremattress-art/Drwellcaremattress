"use client";

import { ModelName } from '@/components/ui/ModelName';
import { featured } from '@/lib/storefront';
import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import {
  Heart,
  ChevronUp,
  RotateCcw,
  CircleDot,
  ShieldCheck,
  Filter,
  Star,
  ArrowRight,
  Sparkles,
  Maximize2
} from 'lucide-react';
import { PRODUCT_CATALOG, getDeduplicatedCatalog } from '@/lib/catalog';
import { LuxuryHRSeriesSection } from '@/components/series/LuxuryHRSeriesSection';
import { BondedSeriesSection } from '@/components/series/BondedSeriesSection';

export interface ProductListingProps {
  homeCollection?: boolean;
  showFilters?: boolean;
  gridCols?: 2 | 3 | 4;
  headingTitle?: string;
  headingSubtitle?: string;
}

const formatThicknessDisplay = (raw?: string) => {
  if (!raw) return '5" – 8"';
  const nums = (raw.match(/\d+/g) || []).map(Number).sort((a, b) => a - b);
  if (nums.length === 0) return raw;
  if (nums.length === 1) return `${nums[0]}"`;
  const min = nums[0];
  const max = nums[nums.length - 1];
  if (min === max) return `${min}"`;
  return `${min}" – ${max}"`;
};

function ProductListingContent({
  homeCollection = false,
  showFilters = true,
  gridCols = 3,
  headingTitle,
  headingSubtitle
}: ProductListingProps) {
  const searchParams = useSearchParams();
  const typeParam = searchParams ? searchParams.get('type') : null;

  const defaultProducts = getDeduplicatedCatalog();

  const [products, setProducts] = useState<any[]>(defaultProducts);
  const [wishlist, setWishlist] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('drwell_user_wishlist');
      if (saved) {
        const parsed = JSON.parse(saved);
        setWishlist(parsed.map((item: any) => typeof item === 'string' ? item : item.slug));
      }
    } catch (e) { }
  }, []);

  const toggleWishlist = (product: any, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const savedStr = localStorage.getItem('drwell_user_wishlist');
      let current: any[] = savedStr ? JSON.parse(savedStr) : [];
      const exists = current.some((item: any) => (typeof item === 'string' ? item : item.slug) === product.slug);
      if (exists) {
        current = current.filter((item: any) => (typeof item === 'string' ? item : item.slug) !== product.slug);
      } else {
        current.push({
          title: product.title,
          slug: product.slug,
          price: product.price || '₹14,999',
          mrp: product.originalPrice ? `₹${Number(product.originalPrice).toLocaleString('en-IN')}` : '₹21,000',
          badge: product.badge || 'ORTHOPEDIC',
        });
      }
      localStorage.setItem('drwell_user_wishlist', JSON.stringify(current));
      setWishlist(current.map(item => typeof item === 'string' ? item : item.slug));
    } catch (err) { }
  };

  useEffect(() => {
    axios.get('/api/products').then((res) => {
      if (res.data && Array.isArray(res.data) && res.data.length > 0) {
        const typeMap: any = {
          'orthopaedic': 'Orthopaedic',
          'memory-foam': 'Memory Foam',
          'latex': 'Latex',
          'hybrid': 'Hybrid',
          'pocket-spring': 'Pocket Spring',
          'bonded': 'Bonded Series',
          'luxury-hr': 'Luxury HR Series',
          'budget': 'Budget Mattress'
        };

        const staticDedupe = getDeduplicatedCatalog();
        const seenNames = new Set<string>();
        const cleanName = (name: string) => (name || 'Mattress').replace(/\s*-\s*\d+\s*(inch|")?|\s+\d+\s*(inch|")?$/i, '').replace(/\s+plus$/i, '').trim();

        const mapped: any[] = [];

        staticDedupe.forEach((s, idx) => {
          seenNames.add(s.title.toLowerCase().trim());
          const priceVal = s.priceValue || 12999;
          mapped.push({
            id: s.id || idx + 1,
            title: s.title,
            slug: s.slug,
            type: s.type || 'Orthopaedic',
            firmness: s.firmness || 'Medium Firm',
            subtitle: s.subtitle || 'Premium Mattress',
            description: s.description || 'Advanced spine support and pressure relief.',
            badge: s.badge || (idx === 0 ? 'BEST SELLER' : (idx === 1 ? 'NEW' : 'POPULAR')),
            badgeColor: s.badgeColor || (idx % 2 === 0 ? 'bg-[#7cb93e] text-white' : 'bg-[#3b82f6] text-white'),
            thickness: s.thickness,
            price: s.price || `₹${priceVal.toLocaleString('en-IN')}`,
            priceValue: priceVal,
            originalPrice: s.originalPrice || Math.round(priceVal * 1.3),
            sqftPrice: s.sqftPrice || 546,
            warranty: s.warranty || 10,
            image: s.image || "/images/products/ecolatex-6.jpeg",
            thicknessVariants: s.thicknessVariants
          });
        });

        // Group DB products by cleaned base name
        const dbGroups = new Map<string, any[]>();
        res.data.forEach((p: any) => {
          const bName = cleanName(p.name).toLowerCase().trim();
          if (bName === 'natural latex' || (p.slug || '').toLowerCase().includes('natural-latex')) return;
          if (!dbGroups.has(bName)) {
            dbGroups.set(bName, []);
          }
          dbGroups.get(bName)!.push(p);
        });

        // Helper to extract thickness in cm from DB product
        const getThicknessCm = (p: any) => {
          if (p.thickness) {
            const match = p.thickness.match(/(\d+)\s*inch/i);
            if (match) return parseInt(match[1]) * 2.54;
          }
          if (p.variants && p.variants[0] && p.variants[0].thickness_cm) {
            return p.variants[0].thickness_cm;
          }
          return 15;
        };

        // For each DB product group, pick the LEAST THICKNESS product
        dbGroups.forEach((groupProducts, baseNameLower) => {
          // Sort ascending by thickness so index 0 is the least thickness
          groupProducts.sort((a, b) => getThicknessCm(a) - getThicknessCm(b));
          const leastP = groupProducts[0];
          const displayName = cleanName(leastP.name);
          const firstV = leastP.variants && leastP.variants[0] ? leastP.variants[0] : null;
          const priceVal = leastP.price || (firstV ? firstV.price : (leastP.sqftPrice ? leastP.sqftPrice * 18 : 12999));
          const origPrice = leastP.originalPrice || (firstV ? firstV.mrp : Math.round(priceVal * 1.3));
          const dbImage = leastP.images && leastP.images[0] ? (typeof leastP.images[0] === 'string' ? leastP.images[0] : leastP.images[0].url) : null;
          const allInchDisplay = Array.from(new Set(groupProducts.map(gp => `${Math.round(getThicknessCm(gp) / 2.54)}"`))).join(' / ');

          if (seenNames.has(baseNameLower)) {
            const existingIndex = mapped.findIndex(m => m.title.toLowerCase().trim() === baseNameLower);
            if (existingIndex !== -1) {
              if (dbImage) mapped[existingIndex].image = dbImage;
              mapped[existingIndex].priceValue = priceVal;
              mapped[existingIndex].price = `₹${priceVal.toLocaleString('en-IN')}`;
              mapped[existingIndex].originalPrice = origPrice;
              if (leastP.description) {
                mapped[existingIndex].subtitle = leastP.description.split('.')[0];
              }
              mapped[existingIndex].thickness = allInchDisplay || mapped[existingIndex].thickness;
              mapped[existingIndex].slug = leastP.slug;
            }
            return;
          }
          seenNames.add(baseNameLower);

          mapped.push({
            id: leastP._id || staticDedupe.length + 1,
            title: displayName,
            slug: leastP.slug,
            type: typeMap[leastP.category] || leastP.category || 'Orthopaedic',
            firmness: leastP.firmness || 'Medium Firm',
            subtitle: leastP.description ? leastP.description.split('.')[0] : 'Premium Mattress',
            description: leastP.description || 'Advanced spine support and pressure relief.',
            badge: 'NEW',
            badgeColor: 'bg-[#3b82f6] text-white',
            thickness: allInchDisplay || `${Math.round(getThicknessCm(leastP) / 2.54)} Inch`,
            price: `₹${priceVal.toLocaleString('en-IN')}`,
            priceValue: priceVal,
            originalPrice: origPrice,
            sqftPrice: leastP.sqftPrice || 546,
            warranty: leastP.warranty_years || leastP.warranty || 10,
            image: dbImage || "/images/products/ecolatex-6.jpeg"
          });
        });

        setProducts(mapped);
      }
    }).catch(err => {
      console.error("Failed to load dynamic products:", err);
    });
  }, []);

  // States for filters
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedFirmnesses, setSelectedFirmnesses] = useState<string[]>([]);

  useEffect(() => {
    if (typeParam) {
      const formatted = typeParam.replace(/\+/g, ' ').trim();
      const match = typesList.find(t => t.toLowerCase() === formatted.toLowerCase()) || formatted;
      setSelectedTypes([match]);
      setTimeout(() => {
        const el = document.getElementById('product-listing-section') || document.querySelector('aside');
        if (el) {
          const yOffset = -100;
          const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }, 150);
    }
  }, [typeParam]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('Best Selling');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const typesList = ['Latex', 'Memory Foam', 'Luxury HR Series', 'Bonded Series', 'Budget Mattress', 'Orthopaedic', 'Hybrid'];
  const firmnessList = ['Soft', 'Medium Soft', 'Medium Firm', 'Firm'];
  const sizesList = ['Single (72 x 36 in)', 'Queen (60 x 72 in)', 'King (72 x 72 in)', 'Custom Size'];

  // Toggle filter helper
  const toggleFilter = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, item: string) => {
    if (list.includes(item)) {
      setList(list.filter(i => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const clearFilters = () => {
    setSelectedTypes([]);
    setSelectedFirmnesses([]);
    setSelectedSizes([]);
  };

  // Filter and Sort Logic
  const processedProducts = useMemo(() => {
    let filtered = products.filter(p => {
      let typeMatch = selectedTypes.length === 0 || selectedTypes.some(t => {
        const normT = (t || '').replace(/\+/g, ' ').toLowerCase().trim();
        const titleLower = (p.title || p.name || '').toLowerCase().trim();
        const slugLower = (p.slug || '').toLowerCase().trim();
        const typeLower = (p.type || '').toLowerCase().trim();
        const categoryLower = (p.category || '').toLowerCase().trim();

        if (normT === 'latex') return typeLower === 'latex' || categoryLower === 'latex' || titleLower.includes('latex') || slugLower.includes('latex') || slugLower.includes('ecolatex');
        if (normT === 'memory foam') return typeLower === 'memory foam' || categoryLower === 'memory-foam' || titleLower.includes('memory') || slugLower.includes('memory');
        if (normT === 'hybrid') {
          return slugLower.includes('luxoria-latex') || slugLower === 'luxoria';
        }
        if (normT === 'orthopaedic' || normT === 'orthopedic') {
          return slugLower.includes('mona-softy') || slugLower.includes('memory-dump') || slugLower.includes('lax-o-bond');
        }
        if (normT === 'bonded series' || normT === 'bonded') {
          return slugLower.includes('softy-bond') || slugLower.includes('memory-bond') || slugLower.includes('lax-o-bond');
        }
        if (normT === 'luxury hr series' || normT === 'luxury hr' || normT === 'hr series' || normT === 'luxury-hr') {
          return slugLower.includes('mona-lite') || slugLower.includes('mona-softy') || slugLower.includes('ecolatex') || slugLower === 'luxoria' || slugLower.includes('luxoria-latex') || slugLower.includes('memory-dump');
        }
        if (normT === 'budget mattress' || normT === 'budget') {
          return slugLower.includes('mona');
        }

        return typeLower === normT || categoryLower === normT;
      });
      let firmnessMatch = selectedFirmnesses.length === 0 || selectedFirmnesses.some(f => {
        const normF = f.toLowerCase().trim();
        const slugLower = (p.slug || '').toLowerCase().trim();
        if (normF === 'soft') return slugLower.includes('memory-dump') || slugLower === 'luxoria' || slugLower.includes('luxoria-latex');
        if (normF === 'firm') return slugLower.includes('mona-lite');
        if (normF === 'medium soft') return slugLower.includes('lax-o-bond') || slugLower.includes('memory-bond') || slugLower.includes('natural-latex');
        if (normF === 'medium firm') return slugLower.includes('ecolatex') || slugLower.includes('softy-bond') || slugLower.includes('mona-softy');
        return (p.firmness || '').toLowerCase().includes(normF);
      });
      let sizeMatch = true;

      return typeMatch && firmnessMatch && sizeMatch;
    });

    // Sorting & Custom Sequence Enforcement
    if (sortBy === 'Price: Low to High') {
      filtered.sort((a, b) => a.priceValue - b.priceValue);
    } else if (sortBy === 'Price: High to Low') {
      filtered.sort((a, b) => b.priceValue - a.priceValue);
    } else if (sortBy === 'Newest Arrivals') {
      filtered.sort((a, b) => b.id - a.id);
    } else {
      // Best Selling / Default: enforce exact requested display order
      const getMasterRank = (item: any) => {
        const t = (item.title || item.name || '').toLowerCase().trim();
        const s = (item.slug || '').toLowerCase().trim();
        if (t === 'mona lite' || s.includes('mona-lite')) return 1;
        if (t === 'mona softy' || s.includes('mona-softy')) return 2;
        if (t === 'eco latex' || s.includes('ecolatex')) return 3;
        if (t === 'luxoria' || s === 'luxoria') return 4;
        if (t === 'luxoria latex' || s.includes('luxoria-latex')) return 5;
        if (t === 'memory dump' || s.includes('memory-dump')) return 6;
        if (t === 'softy bond' || s.includes('softy-bond')) return 7;
        if (t === 'memory bond' || s.includes('memory-bond')) return 8;
        if (t === 'lax-o-bond' || s.includes('lax-o-bond')) return 9;
        if (t === 'natural latex' || s.includes('natural-latex')) return 10;
        return 99;
      };
      filtered.sort((a, b) => getMasterRank(a) - getMasterRank(b));
    }

    return filtered;
  }, [products, selectedTypes, selectedFirmnesses, selectedSizes, sortBy]);

  if (homeCollection) {
    const query = headingTitle ? searchParams?.get('search')?.trim() || '' : '';
    const group = headingTitle && typeParam && ['Pocket Spring','Latex','Memory Foam'].includes(typeParam) ? typeParam : '';
    const cards = featured(products, query, group);
    if (sortBy.startsWith('Price')) {
      cards.sort((a, b) => (a.priceValue - b.priceValue) * (sortBy === 'Price: Low to High' ? 1 : -1));
    }
    return (
      <section className="mx-auto max-w-[1450px] px-3 sm:px-8 lg:px-14 pt-6 sm:pt-16 pb-8 sm:pb-14 text-[#0B1A2A]" aria-labelledby="collection-title">
        <div className="mb-4 sm:mb-7 flex flex-wrap items-center justify-between gap-2 sm:gap-4">
          <div>
            <h2 id="collection-title" className="font-heading text-[20px] sm:text-4xl font-bold tracking-tight">{query ? 'Results for “' + query + '”' : group || 'Shop mattresses'}</h2>
          </div>
          <select aria-label="Sort mattresses" className="max-w-[122px] sm:max-w-none rounded-lg border border-slate-200 bg-white px-2 py-2 sm:px-4 sm:py-3 text-sm sm:text-base font-semibold"
            value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="Best Selling">Featured</option>
            <option>Price: Low to High</option>
            <option>Price: High to Low</option>
          </select>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          {!cards.length && <p className="py-8">No matches. <Link href="/collections" className="underline">See all mattresses</Link></p>}
          {cards.map((product) => (
            <article key={product.slug} className="group flex min-w-0 flex-col bg-white border border-slate-200 rounded-xl overflow-hidden sm:border-0 sm:rounded-none">
              <div className="relative aspect-[4/3] rounded-none sm:rounded-2xl bg-slate-50 overflow-hidden">
                <Link href={`/product/${product.slug}`} className="absolute inset-0">
                  <Image src={product.image} alt={product.title} fill loading="eager"
                    sizes="(min-width: 1450px) 430px, (min-width: 1024px) 32vw, (min-width: 640px) 48vw, 46vw"
                    className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />
                </Link>
                <button type="button" aria-label={`Save ${product.title}`} aria-pressed={wishlist.includes(product.slug)}
                  onClick={e => toggleWishlist(product, e)} className="absolute right-2 top-2 sm:right-4 sm:top-4 grid h-8 w-8 sm:h-11 sm:w-11 place-items-center rounded-full bg-white shadow-sm">
                  <Heart size={16} className={wishlist.includes(product.slug) ? 'fill-red-500 text-red-500' : ''} />
                </button>
              </div>
              <div className="flex flex-1 flex-col p-2.5 sm:px-1 sm:pt-5 sm:pb-4">
                <h3 className="font-heading text-[16px] leading-tight sm:text-2xl lg:text-[26px] font-extrabold tracking-tight"><ModelName name={product.title} /></h3>
                <p className="mt-1.5 mb-2 sm:mb-4 text-[12px] sm:text-base font-medium leading-snug text-slate-700 line-clamp-2 sm:line-clamp-none">{product.feel}</p>
                <div className="mt-auto border-t border-slate-100 pt-2 sm:pt-4 flex flex-col sm:flex-row sm:flex-wrap justify-between gap-1 sm:gap-2 text-[11px] sm:text-sm font-semibold">
                  <span>{formatThicknessDisplay(product.thickness)} thick</span>
                  <span className="inline-flex w-fit items-center gap-1 rounded-md bg-[#edf5e8] px-1.5 py-1 sm:px-2.5 text-[12px] sm:text-base font-extrabold leading-tight text-[#315b24]"><ShieldCheck size={17} className="shrink-0 text-[#52851a]" aria-hidden="true" />{product.warranty} yr warranty</span>
                </div>
                <div className="flex items-baseline flex-wrap gap-x-1.5 gap-y-0.5 my-2.5 sm:my-4">
                  <span className="text-[11px] sm:text-sm font-medium text-slate-600">From</span>
                  <span className="text-lg sm:text-2xl font-bold text-[#0B1A2A] tracking-tight leading-tight block">{product.price}</span>
                  {product.originalPrice > product.priceValue && <del className="text-xs sm:text-base font-medium text-slate-500">₹{Number(product.originalPrice).toLocaleString('en-IN')}</del>}
                </div>
                <Link href={`/product/${product.slug}`} className="flex items-center justify-center gap-1.5 rounded-lg bg-[#123449] py-2.5 sm:py-3.5 text-white text-[13px] sm:text-base font-semibold hover:bg-[#09466f]">
                  View details <ArrowRight size={17} />
                </Link>
              </div>
            </article>
          ))}
          <aside className="col-span-2 lg:col-span-1 flex flex-col justify-center rounded-xl bg-[#eef4f2] text-[#123449] p-4 sm:p-7 lg:p-9">
            <p className="text-xs uppercase tracking-[.2em] font-bold text-[#23635d]">Buying guide</p>
            <h3 className="font-heading text-xl sm:text-2xl font-bold mt-2 mb-3">Before you choose</h3>
            {[
              ['How do I measure my bed?', 'Measure the inner length and width of the cot in inches. Use the smaller reading if the two ends differ.'],
              ['Foam or latex?', 'Memory foam gently cradles you. Latex springs back more quickly when you change position.'],
              ['Which Luxoria should I choose?', 'Both have pocket springs. Choose Luxoria for a cushioned foam top or Luxoria Latex for a more responsive surface.'],
              ['What will my size cost?', 'Open View details and select your mattress dimensions and thickness to see the price.']
            ].map(([q, answer]) => (
              <details key={q} className="border-t border-[#c9d8d5] py-3">
                <summary className="cursor-pointer font-semibold">{q}</summary>
                <p className="mt-3 text-sm leading-6 text-slate-600">{answer}</p>
              </details>
            ))}
          </aside>
        </div>
      </section>
    );
  }

  const isSpecialSeries = selectedTypes.includes('Bonded Series') || selectedTypes.includes('Luxury HR Series');
  const hasFilterSidebar = showFilters && !isSpecialSeries;

  return (
    <div className="container mx-auto px-4 pb-16 relative z-20 bg-white pt-6 sm:pt-10">
      
      {/* Dynamic Series Dedicated Showroom Showcase (Placed at top, full width, when series is active) */}
      {selectedTypes.includes('Bonded Series') && (
        <div className="mb-14 w-full">
          <BondedSeriesSection />
        </div>
      )}

      {selectedTypes.includes('Luxury HR Series') && (
        <div className="mb-14 w-full">
          <LuxuryHRSeriesSection />
        </div>
      )}

      <div id="series-products" className={`flex flex-col ${hasFilterSidebar ? 'lg:flex-row' : ''} gap-8 items-start`}>

        {/* Mobile Filter Toggle */}
        {hasFilterSidebar && (
          <div className="lg:hidden w-full flex justify-between items-center bg-gray-50 p-4 rounded-xl -mb-4 border border-gray-100">
            <Button onClick={() => setShowMobileFilters(!showMobileFilters)} variant="outline" className="flex items-center gap-2 font-bold text-[#0B1A2A] bg-white">
              <Filter className="w-4 h-4" />
              {showMobileFilters ? "Hide Filters" : "Show Filters"}
            </Button>
            <span className="text-sm font-bold text-gray-500">{processedProducts.length} Products</span>
          </div>
        )}

        {/* Sidebar */}
        {hasFilterSidebar && (
          <aside className={`w-full lg:w-64 flex-shrink-0 lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] overflow-y-auto hide-scrollbar self-start ${showMobileFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-2xl p-6 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.1)] mb-4">
              <h2 className="font-heading font-bold text-lg mb-6 text-[#0B1A2A]">Filter By</h2>

              {/* Mattress Type */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-4 cursor-pointer">
                  <h3 className="font-semibold text-sm">Mattress Type</h3>
                  <ChevronUp className="w-4 h-4 text-[#64748b]" />
                </div>
                <div className="space-y-3">
                  {typesList.map((type) => {
                    const isActive = selectedTypes.includes(type);
                    return (
                      <label key={type} className="flex items-center gap-3 cursor-pointer group" onClick={() => toggleFilter(selectedTypes, setSelectedTypes, type)}>
                        <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${isActive ? 'bg-[#0B1A2A] border-[#0B1A2A]' : 'border-gray-200 group-hover:border-[#0B1A2A]'}`}>
                          {isActive && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                        </div>
                        <span className={`text-sm transition-colors ${isActive ? 'text-[#0B1A2A] font-semibold' : 'text-[#64748b] group-hover:text-[#0B1A2A]'}`}>{type}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="h-px bg-gray-100 w-full mb-6"></div>

              {/* Firmness Level */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-4 cursor-pointer">
                  <h3 className="font-semibold text-sm">Firmness Level</h3>
                  <ChevronUp className="w-4 h-4 text-[#64748b]" />
                </div>
                <div className="space-y-3">
                  {firmnessList.map((level) => {
                    const isActive = selectedFirmnesses.includes(level);
                    return (
                      <label key={level} className="flex items-center gap-3 cursor-pointer group" onClick={() => toggleFilter(selectedFirmnesses, setSelectedFirmnesses, level)}>
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${isActive ? 'border-[#0B1A2A]' : 'border-gray-200 group-hover:border-[#0B1A2A]'}`}>
                          {isActive && <div className="w-2 h-2 rounded-full bg-[#0B1A2A]"></div>}
                        </div>
                        <span className={`text-sm transition-colors ${isActive ? 'text-[#0B1A2A] font-semibold' : 'text-[#64748b] group-hover:text-[#0B1A2A]'}`}>{level}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <Button onClick={clearFilters} variant="outline" className="w-full flex items-center justify-center gap-2 border-gray-200 text-[#0B1A2A] hover:bg-gray-50 rounded-lg">
                <RotateCcw className="w-4 h-4 text-[#7cb93e]" />
                Clear All Filters
              </Button>
            </div>
          </aside>
        )}

        {/* Main Content */}
        <main className={hasFilterSidebar ? "flex-grow min-w-0" : "w-full"}>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4 border-b border-gray-100 pb-6">
            <div>
              {isSpecialSeries && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#0682E4] text-xs font-bold uppercase tracking-wider mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  {selectedTypes.includes('Bonded Series') ? 'Heavy Weight Support Range' : 'Showroom Flagship Collection'}
                </div>
              )}
              <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#0B1A2A] tracking-tight">
                {headingTitle || (selectedTypes.includes('Bonded Series') ? 'Bonded Series Models' : selectedTypes.includes('Luxury HR Series') ? 'Luxury HR Series Models' : 'Our Collections')}
              </h2>
              <p className="text-[#64748b] text-sm md:text-base font-medium max-w-xl mt-1">
                {headingSubtitle || (selectedTypes.includes('Bonded Series')
                  ? 'Specially designed for heavy weight sleepers above 80 kg, engineered with High-Density Bonded Foam for zero mattress sagging.'
                  : selectedTypes.includes('Luxury HR Series')
                    ? 'Experience luxury and choose your comfort with our flagship high resilience & organic variants.'
                    : 'Explore our meticulously crafted range of mattresses, designed for the ultimate restorative sleep experience.')}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-2 rounded-xl">
                {processedProducts.length} Models
              </span>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="appearance-none bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 pr-10 text-sm font-bold text-[#0B1A2A] focus:outline-none focus:ring-2 focus:ring-[#7cb93e] focus:border-transparent transition-shadow cursor-pointer shadow-sm"
                >
                  <option>Best Selling</option>
                  <option>Price: Low to High</option>
                  <option>Price: High to Low</option>
                  <option>Newest Arrivals</option>
                </select>
                <ChevronUp className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 rotate-180 pointer-events-none text-[#0B1A2A]" />
              </div>
            </div>
          </div>

          {processedProducts.length === 0 ? (
            <div className="py-20 text-center text-gray-500 font-medium">No products match your selected filters.</div>
          ) : (
            <div className={`grid grid-cols-2 md:grid-cols-2 ${!hasFilterSidebar || gridCols === 3 ? 'lg:grid-cols-3' : 'xl:grid-cols-2'} gap-3 md:gap-8`}>
              {processedProducts.map((product, index) => (
                <div
                  key={product.id}
                  className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-5 flex flex-col shadow-[0_4px_20px_-10px_rgba(0,0,0,0.06)] group hover:shadow-[0_16px_40px_-12px_rgba(0,0,0,0.12)] transition-all duration-300 border border-gray-100 hover:border-gray-200 hover:-translate-y-1"
                >

                    {/* Image & Wishlist */}
                    <div className="relative rounded-xl sm:rounded-2xl overflow-hidden aspect-[4/3] bg-[#f8fafc] mb-3 sm:mb-4">
                      <Link href={`/product/${product.slug}`} className="absolute inset-0 block" aria-label={product.title}>
                        <Image
                          src={product.image}
                          alt={product.title}
                          fill
                          loading={index < 3 ? 'eager' : 'lazy'}
                          sizes="(max-width: 767px) calc(50vw - 46px), (max-width: 1023px) 320px, (max-width: 1279px) 270px, (max-width: 1535px) 355px, 440px"
                          className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                        />
                      </Link>

                      <button
                        onClick={(e) => toggleWishlist(product, e)}
                        className={`absolute top-2 right-2 sm:top-3 sm:right-3 w-7 h-7 sm:w-9 sm:h-9 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-md hover:bg-white transition-all transform active:scale-90 ${wishlist.includes(product.slug) ? 'text-red-500' : 'text-[#64748b] hover:text-red-500'
                          }`}
                      >
                        <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${wishlist.includes(product.slug) ? 'fill-red-500 text-red-500' : ''}`} strokeWidth={2} />
                      </button>
                    </div>

                    {/* Content */}
                    <div className="flex-grow flex flex-col justify-between">
                      <div>
                        {/* Title & Price Header — on mobile: title + rating in one row, price on second */}
                        {/* Mobile stacks: [Title | FROM+Price], rating aligned with price row */}
                        <div className="mb-2">
                          {/* Row 1: Title (left) + FROM+Price (right) */}
                          <div className="flex justify-between items-start gap-2">
                            <div className="min-w-0 flex-1">
                              <h3 className="font-heading font-black text-base sm:text-2xl text-[#0B1A2A] group-hover:text-[#0682E4] transition-colors leading-tight truncate">
                                {product.title}
                              </h3>
                              <div className="h-0.5 w-7 sm:w-9 bg-[#0682E4] rounded-full mt-1 sm:mt-1.5" />
                            </div>

                            {/* Price block */}
                            <div className="text-right shrink-0">
                              <span className="inline-block bg-blue-50 text-[#0682E4] text-[9px] sm:text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider mb-0.5">
                                FROM
                              </span>
                              <div className="flex items-baseline justify-end gap-1">
                                {product.originalPrice && (
                                  <span className="hidden sm:inline text-xs font-semibold text-gray-400 line-through">
                                    ₹{Number(product.originalPrice).toLocaleString('en-IN')}
                                  </span>
                                )}
                                <span className="text-lg sm:text-2xl font-bold text-[#0B1A2A] tracking-tight leading-tight block">
                                  {product.price}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Divider */}
                        <div className="w-full h-px bg-slate-100 my-2 sm:my-3" />

                        {/* Specs Bar — mobile: 2-col top row (Rating + Price aligned), then thickness + warranty below */}
                        {/* Desktop: 3-column inline */}

                        {/* ── MOBILE LAYOUT (block sm:hidden) ── */}
                        <div className="block sm:hidden mb-3">
                          {/* Row 1: Rating (left) | aligned with price above */}
                          <div className="flex items-center gap-1.5 mb-2">
                            <Star className="w-4 h-4 fill-amber-400 text-amber-400 shrink-0" />
                            <span className="text-sm font-black text-[#0B1A2A]">{product.rating || 4.8}</span>
                            <span className="text-[11px] font-semibold text-slate-500">({(product.reviews || 1240).toLocaleString('en-IN')})</span>
                          </div>
                          {/* Row 2: Thickness | Warranty — separated clearly */}
                          <div className="flex items-center gap-0 bg-slate-50 rounded-xl border border-slate-100 overflow-hidden">
                            {/* Thickness cell */}
                            <div className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2 border-r border-slate-200">
                              <Maximize2 className="w-3.5 h-3.5 text-[#0682E4] shrink-0" />
                              <div className="leading-none">
                                <span className="text-[11px] font-black text-[#0B1A2A] block whitespace-nowrap">
                                  {formatThicknessDisplay(product.thickness)}
                                </span>
                                <span className="text-[9px] font-bold text-slate-500 block mt-0.5">Thickness</span>
                              </div>
                            </div>
                            {/* Warranty cell */}
                            <div className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2">
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <div className="leading-none">
                                <span className="text-[11px] font-black text-emerald-700 block whitespace-nowrap">
                                  {product.warranty ? `${product.warranty}-Year` : '10-Year'}
                                </span>
                                <span className="text-[9px] font-bold text-emerald-600 block mt-0.5">Warranty</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* ── DESKTOP LAYOUT (hidden sm:block) — 3-col inline as before ── */}
                        <div className="hidden sm:grid grid-cols-3 items-center text-center py-1.5 mb-3 sm:mb-4 bg-slate-50/80 rounded-xl px-1 border border-slate-100">
                          {/* 1. Rating */}
                          <div className="flex items-center justify-center gap-1 sm:gap-1.5 border-r border-slate-200/80 pr-1 min-w-0">
                            <Star className="w-4 h-4 fill-amber-400 text-amber-400 shrink-0" />
                            <div className="text-left leading-none min-w-0">
                              <span className="text-xs font-black text-[#0B1A2A] block">
                                {product.rating || 4.8}
                              </span>
                              <span className="text-[10px] font-semibold text-[#64748b] block mt-0.5 truncate">
                                ({(product.reviews || 1240).toLocaleString('en-IN')})
                              </span>
                            </div>
                          </div>

                          {/* 2. Thickness */}
                          <div className="flex items-center justify-center gap-1 sm:gap-1.5 px-1 min-w-0" title={`Available thickness: ${product.thickness || 'Standard'}`}>
                            <Maximize2 className="w-4 h-4 text-[#0682E4] shrink-0" />
                            <div className="text-left leading-none min-w-0">
                              <span className="text-xs font-black text-[#0B1A2A] block whitespace-nowrap">
                                {formatThicknessDisplay(product.thickness)}
                              </span>
                              <span className="text-[10px] font-bold text-slate-500 block mt-0.5">
                                Thickness
                              </span>
                            </div>
                          </div>

                          {/* 3. Warranty */}
                          <div className="flex items-center justify-center gap-1 sm:gap-1.5 border-l border-slate-200/80 pl-1 min-w-0">
                            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                            <div className="text-left leading-none min-w-0">
                              <span className="text-xs font-black text-emerald-700 block whitespace-nowrap">
                                {product.warranty ? `${product.warranty}-Yr` : '10-Yr'}
                              </span>
                              <span className="text-[10px] font-bold text-emerald-700 block mt-0.5">
                                Warranty
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Action Button */}
                      <Link href={`/product/${product.slug}`} className="block mt-auto">
                        <Button className="w-full bg-[#0682E4] hover:bg-[#0570c7] text-white rounded-xl h-9 sm:h-11 font-black text-xs sm:text-sm shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-1.5 group/btn">
                          <span>View Details</span>
                          <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transform group-hover/btn:translate-x-1 transition-transform" />
                        </Button>
                      </Link>
                    </div>

                                    </div>
              ))}
                                  </div>
          )}
                                </main>
                              </div>
                            </div>
                            );
}

                            export function ProductListing(props: ProductListingProps = { }) {
  return (
                            <Suspense fallback={<div className="py-20 text-center text-gray-500 font-bold text-lg">Loading collection...</div>}>
                              <ProductListingContent {...props} />
                            </Suspense>
                            );
}
