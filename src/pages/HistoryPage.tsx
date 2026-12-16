import HistoryList from "../components/HistoryList";

const HistoryPage = () => (
  <div className="mx-auto flex w-full max-w-[62rem] flex-col gap-6">
    <div>
      <p className="text-kicker uppercase text-iris-300">This session</p>
      <h1 className="mt-1.5 font-display text-h2 text-ink">Your roll</h1>
      <p className="measure mt-2 text-ink-muted">
        Img-Gene keeps images in this tab, not in an account gallery. Reuse a prompt to iterate on a
        result, and download anything worth keeping before you close the window.
      </p>
    </div>

    <HistoryList />
  </div>
);

export default HistoryPage;
