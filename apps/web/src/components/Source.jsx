/** Credits a quote or names a code snippet. Other modes have no source to show. */
export default function Source({ source, className = '' }) {
  if (!source?.author && !source?.title) return null;
  return (
    <p className={`text-sm text-muted ${className}`}>
      {source.author ? (
        <>
          {source.author}, <cite>{source.work}</cite>
        </>
      ) : (
        source.title
      )}
    </p>
  );
}
