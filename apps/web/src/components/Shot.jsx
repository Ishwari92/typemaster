/** A picture of the app, 760 wide as it was taken. Its size keeps the page from moving while it loads. */
export default function Shot({ src, height, alt, children, eager = false }) {
  return (
    <figure className="shot">
      <img src={src} width={760} height={height} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
      {children && <figcaption>{children}</figcaption>}
    </figure>
  );
}
