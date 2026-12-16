import Nav from "../components/Nav";
import { LinkButton } from "../components/Button";

const NotFoundPage = () => (
  <div className="stage-light flex min-h-dvh flex-col">
    <span className="grain-overlay" aria-hidden="true" />
    <Nav />

    <main className="flex flex-1 items-center justify-center px-5 py-20 sm:px-8">
      <div className="max-w-[28rem] text-center">
        <p className="font-display text-7xl font-bold tabular-nums text-iris-500">404</p>
        <h1 className="mt-4 font-display text-h2 text-ink">Nothing at this coordinate</h1>
        <p className="measure mx-auto mt-3 text-ink-muted">
          The lens looked and found no image here. It may have been moved, or the address was a
          little off.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <LinkButton to="/" size="md">
            Back to home
          </LinkButton>
          <LinkButton to="/pricing" variant="ghost" size="md">
            See the plans
          </LinkButton>
        </div>
      </div>
    </main>
  </div>
);

export default NotFoundPage;
