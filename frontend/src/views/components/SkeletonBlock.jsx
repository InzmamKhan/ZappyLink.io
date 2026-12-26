export function SkeletonBlock({ height = '1rem', width = '100%' }) {
  return (
    <span
      className="skeleton"
      style={{ height, width }}
      aria-hidden="true"
    />
  );
}

export function SkeletonRows({ count = 5, height = '2.75rem' }) {
  return (
    <div className="skeleton-stack" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonBlock key={index} height={height} />
      ))}
    </div>
  );
}
