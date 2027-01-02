export const range = [
  {key:'mona-lite', title:'Mona Softy', feel:'Soft foam over a high-resilience foam base', group:'Luxury HR Series', layers:['Breathable knitted cover','Super soft foam','High-resilience foam base']},
  {key:'ecolatex', title:'Eco Latex', feel:'Natural latex with a springy feel', group:'Luxury HR Series', layers:['Natural latex','Super soft foam','High-resilience foam base']},
  {key:'memory-dump', title:'Memory Dump', feel:'Memory foam that follows your shape', group:'Luxury HR Series', layers:['Memory foam','Super soft foam','High-resilience foam base']},
  {key:'luxoria', title:'Luxoria', feel:'Pocket springs with a cushioned foam top', group:'Pocket Spring', layers:['Premium quilted cover','Super soft foam','Cotton felt','Individually pocketed springs with a foam border','Cotton felt and quilted base']},
  {key:'luxoria-latex', title:'Luxoria Latex', feel:'Pocket springs with a natural latex top', group:'Pocket Spring', layers:['Premium quilted cover','Natural latex','Cotton felt','Individually pocketed springs with a foam border','Cotton felt and quilted base']}
];

export function modelFor(slug = '') {
  const key = slug.toLowerCase().replace(/-\d+(?:-?inch)?$/, '').replace('eco-latex','ecolatex');
  return range.find(m => m.key === key);
}

export function featured<T extends {slug: string}>(items: T[], search = '', group = '') {
  return range.flatMap(m => {
    const item = items.find(p => modelFor(p.slug) === m);
    const matches = !group || m.group === group ||
      (group === 'Latex' && m.title.includes('Latex')) ||
      (group === 'Memory Foam' && m.key === 'memory-dump');
    const terms = [m.title, m.feel, m.group, ...m.layers, m.key.replace(/-/g,' ')].join(' ').toLowerCase();
    return item && matches && terms.includes(search.toLowerCase().trim())
      ? [{ ...item, title:m.title, feel:m.feel, subtitle:m.feel }] : [];
  });
}
