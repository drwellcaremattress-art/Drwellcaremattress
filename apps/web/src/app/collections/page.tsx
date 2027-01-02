import { ProductListing } from '@/components/ui/ProductListing';
import Link from 'next/link';

export default function Collections() {
  return (
    <div className="bg-white pt-28">
      <header className="bg-[#f5f2ea] px-5 py-10 sm:py-14 text-center text-[#123449]">
        <h1 className="font-heading font-semibold text-4xl sm:text-6xl tracking-tight">Our mattresses</h1>
        <div className="flex flex-wrap justify-center gap-3 mt-6 text-sm font-semibold">
          {['All mattresses','Luxury HR Series','Pocket Spring','Latex','Memory Foam'].map((name,i) =>
            <Link key={name} href={i ? '/collections?type=' + encodeURIComponent(name) : '/collections'}
              className="rounded-full bg-white px-4 py-3 hover:bg-[#123449] hover:text-white">{name}</Link>)}
        </div>
      </header>
      <ProductListing homeCollection showFilters={false} headingTitle="Mattresses" />
    </div>
  );
}
