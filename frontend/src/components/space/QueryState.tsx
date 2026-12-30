import { TireLoader } from "@/components/Tire";
import type { QueryStateProps } from "@/types/components";

/** Chargement, puis message et nouvel essai si les données n'arrivent pas. */
export default function QueryState({ query, text }: QueryStateProps) {
  return (
    <>
      {query.isLoading && <TireLoader text={text} />}
      <ErrorMessage error={query.error} />
      {query.isLoadingError && (
        <button type="button" onClick={() => query.refetch()} className="btn btn-ghost mt-5 ml-1 cursor-pointer">
          Réessayer
        </button>
      )}
    </>
  );
}

export function ErrorMessage({ error }: { error: Error | null }) {
  return (
    <div role="alert">
      {error && <p className="mt-5 border-l-8 border-flame bg-panel px-5 py-4 text-white">{error.message}</p>}
    </div>
  );
}
