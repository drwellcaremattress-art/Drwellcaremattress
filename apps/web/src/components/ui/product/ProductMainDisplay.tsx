"use client";

import { useState, useEffect } from 'react';
import { ImageGallery } from '@/components/ui/product/ImageGallery';
import { ProductInfo } from '@/components/ui/product/ProductInfo';

import { ProductDetails } from '@/components/ui/product/ProductDetails';

interface ProductMainDisplayProps {
  product: any;
}

export function ProductMainDisplay({ product }: ProductMainDisplayProps) {
  const matchedVariantIdx = product.thicknessVariants?.findIndex((v: any) => v.slug === product.slug);
  const initialVariantIndex = matchedVariantIdx !== undefined && matchedVariantIdx >= 0 ? matchedVariantIdx : 0;

  const [activeVariantIndex, setActiveVariantIndex] = useState<number>(initialVariantIndex);

  useEffect(() => {
    if (product.thicknessVariants && product.thicknessVariants.length > 0) {
      const idx = product.thicknessVariants.findIndex((v: any) => v.slug === product.slug);
      setActiveVariantIndex(idx >= 0 ? idx : 0);
    }
  }, [product.slug]);

  const defaultColorName = product.colors && product.colors.length > 0 ? product.colors[0].name : 'White';
  const [selectedColor, setSelectedColor] = useState<string>(defaultColorName);

  const activeVariant = product.thicknessVariants && product.thicknessVariants.length > 0 
    ? product.thicknessVariants[activeVariantIndex] 
    : null;

  const currentColors = (activeVariant?.colors && activeVariant.colors.length > 0)
    ? activeVariant.colors
    : (product.colors || []);

  const currentVideoUrl = activeVariant?.videoUrl || product.videoUrl || null;

  // Derive images for the currently selected thickness variant
  let currentImages = product.images || [];
  if (activeVariant?.images && activeVariant.images.length > 0) {
    currentImages = activeVariant.images;
  } else if (activeVariant?.image) {
    currentImages = [activeVariant.image, ...(product.images || []).slice(1)];
  }

  // Active color image logic:
  // If the active color has a specific image assigned, bring it to the front so the gallery displays it!
  const activeColorObj = currentColors.find(
    (c: any) =>
      c.name?.toLowerCase().trim() === selectedColor?.toLowerCase().trim() ||
      (selectedColor?.toLowerCase().includes('white') && c.name?.toLowerCase().includes('white')) ||
      (selectedColor?.toLowerCase().includes('blue') && c.name?.toLowerCase().includes('blue')) ||
      (selectedColor?.toLowerCase().includes('gray') && c.name?.toLowerCase().includes('gray'))
  );

  if (activeColorObj?.image && activeColorObj.image.trim()) {
    const colorImg = activeColorObj.image.trim();
    currentImages = [colorImg, ...currentImages.filter((img: string) => img !== colorImg)];
  }

  // Skip the old name printed on the legacy Mona Lite diagram.
  if (product.displayName === 'Mona Softy' && product.slug?.startsWith('mona-lite')) {
    const photos = currentImages.filter((src: string) => !src.includes('file_up9zgs.png'));
    if (photos.length) currentImages = photos;
  }

  const handleVariantChange = (idx: number, variantSlug?: string) => {
    setActiveVariantIndex(idx);
    if (variantSlug && typeof window !== 'undefined') {
      window.history.replaceState(null, '', `/product/${variantSlug}`);
    }
  };

  const handleColorChange = (colorName: string) => {
    setSelectedColor(colorName);
  };

  return (
    <div className="flex flex-col gap-10 lg:gap-14">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] gap-7 lg:gap-9 xl:gap-12 items-start">
        {/* Left: Gallery (7 cols) */}
        <div className="min-w-0 lg:sticky lg:top-7">
          <ImageGallery images={currentImages} videoUrl={currentVideoUrl} title={product.displayName || product.title} badge={activeVariant?.thickness || product.thickness} />
          {product.displayFeel && <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-base font-bold text-[#123449]">
            <a href="#materials" className="underline underline-offset-4">Explore the layers</a>
            <a href="#customer-reviews" className="underline underline-offset-4">Customer reviews</a>
          </div>}
        </div>

        {/* Right: Info & Purchase (5 cols) */}
        <div className="min-w-0 lg:rounded-[28px] lg:border lg:border-[#dce6df] lg:bg-[#f8faf7] lg:p-6 xl:p-8">
          <ProductInfo 
            product={{
              ...product,
              colors: currentColors,
            }} 
            externalVariantIndex={activeVariantIndex}
            onVariantChange={handleVariantChange}
            selectedColor={selectedColor}
            onColorChange={handleColorChange}
          />
        </div>
      </div>



      {/* Bottom Section: Product Details & Specs, updating dynamically with selected thickness */}
      <ProductDetails product={product} activeVariant={activeVariant} />
    </div>
  );
}
