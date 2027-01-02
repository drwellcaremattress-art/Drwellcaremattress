export function ModelName({ name }: { name: string }) {
  const split = name === 'Luxoria' ? 3 : name.indexOf(' ');
  return (
    <span className="text-[#006eaf]">
      {split < 1 ? name : <>{name.slice(0,split)}<span className="text-[#52851a]">{name.slice(split)}</span></>}
    </span>
  );
}
