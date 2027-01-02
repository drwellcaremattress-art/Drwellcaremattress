import { ModelName } from '@/components/ui/ModelName';
import { featured, modelFor } from '@/lib/storefront';
import { notFound } from 'next/navigation';
import { connectDB } from '@/lib/db';
import { Product as ProductModel } from '@/lib/models/Product';
import { ImageGallery } from '@/components/ui/product/ImageGallery';
import { ProductInfo } from '@/components/ui/product/ProductInfo';
import { ProductMainDisplay } from '@/components/ui/product/ProductMainDisplay';
import { ProductDetails } from '@/components/ui/product/ProductDetails';
import { Heart, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { PRODUCT_CATALOG } from '@/lib/catalog';

interface PageProps {
  params: {
    slug: string;
  };
}

export default async function ProductPage({ params }: PageProps) {
  // Use params.slug directly in Next.js 14 App Router
  const { slug } = params;
  if (slug.toLowerCase().includes('natural-latex')) {
    notFound();
  }

  const productCatalog = [...PRODUCT_CATALOG];
  let dbProduct: any = null;
  let allDbProducts: any[] = [];

  try {
    await connectDB();
    // Fetch the selected mattress and the fields used for variants and related cards together.
    const [selected, related] = await Promise.allSettled([
      ProductModel.findOne({ slug }).lean().exec(),
      ProductModel.find({ status: 'active' })
        .select('slug name images videoUrl colors thickness price originalPrice sqftPrice layersImage warranty_years warranty variants.thickness_cm variants.price variants.mrp')
        .lean().exec(),
    ]);
    if (selected.status === 'rejected') throw selected.reason;
    dbProduct = selected.value;
    if (related.status === 'fulfilled') allDbProducts = related.value;
    else console.error('Related mattress lookup failed:', related.reason);
  } catch (err) {
    console.error("Error fetching product from DB:", err);
  }

  // Update productCatalog with latest images from DB so "You May Also Like" is accurate
  const mergedCatalog = productCatalog.map(p => {
    const dbMatch = allDbProducts.find(db => db.slug === p.slug);
    if (dbMatch && dbMatch.images && dbMatch.images.length > 0) {
      const dbImage = typeof dbMatch.images[0] === 'string' ? dbMatch.images[0] : dbMatch.images[0].url;
      if (dbImage) {
        return { ...p, images: [dbImage, ...p.images.slice(1)] };
      }
    }
    return p;
  });

  let product: any = null;
  if (dbProduct) {
    const cleanName = (n: string) => (n || '').replace(/\s*-\s*\d+\s*(inch|")?|\s+\d+\s*(inch|")?$/i, '').replace(/\s+plus$/i, '').trim().toLowerCase();
    const targetBase = cleanName(dbProduct.name);
    const siblingProducts = allDbProducts.filter(p => cleanName(p.name) === targetBase);

    // 1. Find matching catalog product FIRST (must be before familyVideoUrl/familyColors use it)
    const matchInCatalog = productCatalog.find(p => p.slug === dbProduct.slug || cleanName(p.name) === targetBase);

    // Family-level media sharing: if any sibling in the mattress family has video or colors, inherit it!
    const familyVideoUrl =
      dbProduct.videoUrl ||
      siblingProducts.find((p: any) => p.videoUrl)?.videoUrl ||
      matchInCatalog?.videoUrl ||
      null;

    const rawFamilyColors =
      dbProduct.colors && dbProduct.colors.length > 0
        ? dbProduct.colors
        : (siblingProducts.find((p: any) => p.colors && p.colors.length > 0)?.colors || null);

    const familyColors = rawFamilyColors && rawFamilyColors.length > 0
      ? rawFamilyColors.map((c: any) => ({
          name: c.name || 'Color',
          hex: c.hex || '#FFFFFF',
          image: c.image || '',
        }))
      : null;

    const getInchVal = (tCm?: number, tStr?: string) => {
      if (tStr) {
        const m = tStr.match(/(\d+)\s*inch/i);
        if (m) return parseInt(m[1]);
      }
      if (tCm) return Math.round(tCm / 2.54);
      return 6;
    };

    const thicknessMap = new Map<number, any>();

    // Seed from matching catalog product if available
    if (matchInCatalog && matchInCatalog.thicknessVariants) {
      matchInCatalog.thicknessVariants.forEach((cv: any) => {
        const inch = getInchVal(cv.thickness_cm, cv.thickness);
        thicknessMap.set(inch, {
          ...cv,
          thickness: `${inch} Inch`,
          thickness_cm: inch * 2.54,
          slug: dbProduct.slug
        });
      });
    }

    // 2. Add/override with actual sibling DB products (these contain the user's uploaded images per thickness!)
    siblingProducts.forEach((sp: any) => {
      const firstV = sp.variants && sp.variants[0] ? sp.variants[0] : null;
      const inch = getInchVal(firstV?.thickness_cm, sp.thickness);
      const thickness_cm = inch * 2.54;
      const priceVal = sp.price || (firstV ? firstV.price : (sp.sqftPrice ? sp.sqftPrice * 18 : 12999));
      const origPrice = sp.originalPrice || (firstV ? firstV.mrp : Math.round(priceVal * 1.3));
      const spImages = sp.images && sp.images.length > 0 ? sp.images.map((i: any) => typeof i === 'string' ? i : i.url) : [];

      thicknessMap.set(inch, {
        thickness: `${inch} Inch`,
        thickness_cm,
        priceValue: priceVal,
        price: `₹${priceVal.toLocaleString('en-IN')}`,
        originalPrice: origPrice,
        sqftPrice: sp.sqftPrice || Math.round(priceVal / 18),
        image: spImages[0] || undefined,
        images: spImages.length > 0 ? spImages : undefined,
        layersImage: sp.layersImage || undefined,
        videoUrl: sp.videoUrl || familyVideoUrl,
        colors: (sp.colors && sp.colors.length > 0)
          ? sp.colors.map((c: any) => ({ name: c.name || 'Color', hex: c.hex || '#FFFFFF', image: c.image || '' }))
          : familyColors,
        slug: sp.slug || dbProduct.slug,
        warranty: sp.warranty_years || sp.warranty || 10,
        warranty_years: sp.warranty_years || sp.warranty || 10
      });
    });

    const dbThicknessVariants = Array.from(thicknessMap.values()).sort((a: any, b: any) => a.thickness_cm - b.thickness_cm);

    // Primary display defaults to the LEAST THICKNESS variant (index 0)
    const leastVariant = dbThicknessVariants[0] || null;
    const defaultImages = leastVariant?.images || (dbProduct.images && dbProduct.images.length > 0 ? dbProduct.images.map((i: any) => typeof i === 'string' ? i : i.url) : ["/images/products/ecolatex-6.jpeg"]);
    const defaultPrice = leastVariant?.priceValue || dbProduct.price || 12999;
    const defaultOriginalPrice = leastVariant?.originalPrice || dbProduct.originalPrice || Math.round(defaultPrice * 1.3);

    product = {
      id: dbProduct.slug,
      slug: dbProduct.slug,
      title: cleanName(dbProduct.name) ? dbProduct.name.replace(/\s*-\s*\d+\s*(inch|")?|\s+\d+\s*(inch|")?$/i, '').replace(/\s+plus$/i, '').trim() : dbProduct.name,
      subtitle: dbProduct.description ? dbProduct.description.split('.')[0] : 'Premium Mattress',
      price: defaultPrice,
      originalPrice: defaultOriginalPrice,
      rating: dbProduct.ratingAvg || matchInCatalog?.rating || 4.8,
      reviews: dbProduct.ratingCount || matchInCatalog?.reviews || 1240,
      firmness: dbProduct.firmness || 'Medium Firm',
      thickness: leastVariant?.thickness || dbProduct.thickness || '6 Inch',
      sqftPrice: leastVariant?.sqftPrice || dbProduct.sqftPrice || 546,
      warranty: dbProduct.warranty_years || dbProduct.warranty || 10,
      features: dbProduct.benefits || ['Advanced spine support', 'Pressure relief', 'Eco-friendly materials'],
      images: defaultImages,
      videoUrl: familyVideoUrl,
      layersImage: dbProduct.layersImage || null,
      viewCount: dbProduct.viewCount || 1,
      colors: familyColors && familyColors.length > 0 ? familyColors : [
        { name: 'White', hex: '#F8FAFC', image: defaultImages[0] || '' },
        { name: 'Blue', hex: '#0682E4', image: '' },
        { name: 'Gray', hex: '#64748B', image: '' },
      ],
      thicknessVariants: dbThicknessVariants.length > 0 ? dbThicknessVariants : undefined,
      // Pass full variants so ProductInfo can read custom subDimensions from the admin
      // Need to stringify/parse to strip out Mongoose ObjectIds and internal properties
      variants: dbProduct.variants ? JSON.parse(JSON.stringify(dbProduct.variants)) : [],
    };
  } else {
    const foundProduct = productCatalog.find(p => p.slug === slug || p.slug === `${slug}-6` || p.name.toLowerCase().replace(/\s+/g, '-') === slug.toLowerCase());
    product = foundProduct ? Object.assign({}, foundProduct, {
      id: foundProduct.id || slug,
      originalPrice: foundProduct.originalPrice || Math.round((foundProduct.priceValue || 12999) * 1.3),
      price: foundProduct.priceValue || 12999,
      warranty: foundProduct.warranty_years || foundProduct.warranty || 10,
      colors: (foundProduct as any).colors || [
        { name: 'White', hex: '#F8FAFC', image: (foundProduct.images && foundProduct.images[0]) || '' },
        { name: 'Blue', hex: '#0682E4', image: '' },
        { name: 'Gray', hex: '#64748B', image: '' },
      ],
      thicknessVariants: foundProduct.thicknessVariants
    }) : null;
  }

  if (!product) {
    notFound();
  }

  const model = modelFor(product.slug);
  const display = { ...product, displayName: model?.title || product.title, displayFeel: model?.feel };
  return (
    <div className="min-h-screen bg-white pt-[78px] sm:pt-28 pb-16 sm:pb-24">

      {/* Top Section: Breadcrumb + Gallery + Product Info */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-7 lg:px-10">
        {/* Breadcrumbs */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-[#475569] mb-3 sm:mb-6 font-medium">
          <a href="/" className="hover:text-[#7cb93e] transition-colors">Home</a>
          <span>/</span>
          <a href="/collections" className="hover:text-[#7cb93e] transition-colors">Mattresses</a>
          <span>/</span>
          <span className="text-[#0B1A2A] font-semibold"><ModelName name={display.displayName} /></span>
        </div>

        {/* Main Product Display: 2 Columns */}
        <ProductMainDisplay product={display} />
      </div>



      <section className="max-w-[1450px] mx-auto px-3 sm:px-5 lg:px-12 pt-8 mt-8 sm:pt-14 sm:mt-14 border-t border-slate-200">
        <div className="flex justify-between items-center flex-wrap gap-3 mb-8">
          <h2 className="font-heading font-bold tracking-tight text-[22px] sm:text-3xl text-[#123449]">Explore more mattresses</h2>
          <Link href="/collections" className="underline underline-offset-4">View collection</Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {featured(mergedCatalog).filter(p => p.title !== display.displayName).slice(0,4).map(p =>
            <Link key={p.slug} href={`/product/${p.slug}`} className="group text-[#123449]">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                <Image src={p.images[0] || p.image} alt={p.title} fill sizes="(min-width:1024px) 24vw, (min-width:640px) 48vw, 94vw" className="object-cover transition-transform group-hover:scale-105" />
              </div>
              <h3 className="mt-2 sm:mt-4 text-base sm:text-xl font-heading font-bold"><ModelName name={p.title} /></h3>
              <p className="mt-1 text-xs sm:text-base font-medium text-slate-700">{p.feel}</p>
            </Link>)}
        </div>
      </section>
    </div>
  );
}
