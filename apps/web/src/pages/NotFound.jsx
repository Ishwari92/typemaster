export default function NotFound() {
  return (
    <section className="my-auto">
      <h1 className="text-3xl font-bold tracking-tight">Page not found</h1>
      <p className="mt-3 max-w-prose text-muted">
        There is nothing at this address. Try the{' '}
        <a href="/" className="text-accent underline underline-offset-4">home page</a> or go straight to a{' '}
        <a href="/test" className="text-accent underline underline-offset-4">typing test</a>.
      </p>
    </section>
  );
}
