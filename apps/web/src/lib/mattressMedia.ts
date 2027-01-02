import { modelFor } from './storefront';

type Layer = { title: string; description: string; thickness?: string };
type Diagram = { src: string; start: number; height: number };
type MattressConstruction = { diagram?: Diagram; introduction: string; highlights: string[]; layers: Layer[]; thicknessKnown: boolean };

const diagrams: Record<string, Diagram> = {
  'mona-lite': { src: '/images/inside/mona-softy.webp', start: 447, height: 560 },
  'ecolatex': { src: '/images/inside/eco-latex.webp', start: 447, height: 590 },
  'memory-dump': { src: '/images/inside/memory-dump.webp', start: 447, height: 575 },
  'luxoria': { src: '/images/inside/luxoria.webp', start: 430, height: 625 },
};

export function constructionFor(slug: string, thickness: string): MattressConstruction | undefined {
  const model = modelFor(slug);
  if (!model) return;
  const inches = Number(String(thickness).match(/\d+/)?.[0]);
  const hr = (known: boolean): Layer => ({
    title: 'High-resilience (HR) support foam',
    description: 'A resilient foundation that supports the comfort layers.',
    thickness: known ? '4″' : undefined,
  });
  const soft = (amount?: number): Layer => ({
    title: 'Super soft foam',
    description: 'Adds a gentle, cushioned feel beneath the sleep surface.',
    thickness: amount ? `${amount}″` : undefined,
  });
  const cover = (title: string, description: string): Layer => ({ title, description });
  if (model.key === 'mona-lite') {
    const known = inches === 5 || inches === 6;
    return { diagram: diagrams[model.key], thicknessKnown: known,
      introduction: 'A soft, straightforward foam mattress with a resilient support base and a breathable knitted sleep surface.',
      highlights: ['Soft cushioning', 'Breathable knitted fabric', 'Resilient HR support'],
      layers: [cover('Breathable knitted fabric', 'A soft, netted outer cover that allows airflow.'), soft(known ? inches - 4 : undefined), hr(known)] };
  }
  if (model.key === 'ecolatex' || model.key === 'memory-dump') {
    const latex = model.key === 'ecolatex';
    const known = inches === 6 || inches === 8;
    const amount = known ? (inches - 4) / 2 : undefined;
    return { diagram: diagrams[model.key], thicknessKnown: known,
      introduction: latex
        ? 'A responsive natural latex sleep surface layered over soft cushioning and a supportive HR foam foundation.'
        : 'A contouring memory foam sleep surface over soft foam and a resilient HR foam base.',
      highlights: latex ? ['Responsive natural latex', 'Soft cushioning', 'Resilient HR support'] : ['Body-contouring memory foam', 'Soft cushioning', 'Resilient HR support'],
      layers: [
        cover(latex ? 'Breathable bamboo fabric' : 'Breathable knitted fabric', 'A comfortable outer cover designed for airflow.'),
        { title: latex ? 'Natural latex' : 'Memory foam', description: latex ? 'A springy comfort layer that responds as you move.' : 'A comfort layer that adapts to your body shape.', thickness: amount ? `${amount}″` : undefined },
        soft(amount), hr(known)
      ] };
  }
  if (model.key === 'luxoria' || model.key === 'luxoria-latex') {
    const latex = model.key === 'luxoria-latex';
    const known = inches === 8;
    return { diagram: diagrams[model.key], thicknessKnown: known,
      introduction: latex
        ? 'Natural latex comfort over individually pocketed springs, finished with a quilted cover and a supportive foam border.'
        : 'A premium Euro top with soft foam cushioning over independently moving pocket springs and a reinforced foam border.',
      highlights: [latex ? 'Natural latex comfort' : 'Plush Euro top', 'Individually pocketed springs', 'Foam edge support'],
      layers: [
        cover('Premium quilted cover', 'A cushioned, neatly finished sleep surface.'),
        latex ? { title: 'Natural latex', description: 'A responsive seven-zone latex comfort layer.', thickness: known ? '2″' : undefined } : { ...soft(known ? 2 : undefined), title: 'Premium super soft foam' },
        cover('Cotton felt', 'A separating layer above the spring unit.'),
        { title: 'Pocket springs with foam border', description: 'Individually pocketed springs provide independent movement, surrounded by a supportive foam border.', thickness: known ? '6″' : undefined },
        cover('Cotton felt and cotton quilt', 'The finishing layers below the spring unit.')
      ] };
  }
}

export function productVideoFor(product: any, variant: any): { url: string; reference?: string } | null {
  const assigned = variant?.videoUrl || product?.videoUrl;
  if (typeof assigned === 'string' && assigned.trim()) return { url: assigned.trim() };
  const key = modelFor(product?.slug)?.key;
  if (key === 'mona-lite') return { url: '/videos/product/mona-softy.mp4', reference: '5-inch construction animation' };
  if (key === 'luxoria') return { url: '/videos/product/luxoria.mp4', reference: '8-inch construction animation' };
  return null;
}
