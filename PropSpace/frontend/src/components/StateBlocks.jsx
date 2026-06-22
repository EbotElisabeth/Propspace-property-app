export function Loader({ label = 'Loading...' }) {
  return (
    <div className="state-block state-loading">
      <div className="spinner" />
      <p>{label}</p>
    </div>
  );
}

export function EmptyState({ message = 'No results found.' }) {
  return (
    <div className="state-block state-empty">
      <p>{message}</p>
    </div>
  );
}

export function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="state-block state-error">
      <p>{message}</p>
      {onRetry && (
        <button className="btn btn-secondary btn-sm" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
