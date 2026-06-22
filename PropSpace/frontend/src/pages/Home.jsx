import { useEffect, useState, useCallback } from 'react';
import { fetchProperties } from '../api/propertyApi';
import PropertyCard from '../components/PropertyCard';
import FilterSidebar from '../components/FilterSidebar';
import { Loader, EmptyState, ErrorState } from '../components/StateBlocks';

export default function Home() {
  const [properties, setProperties] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | success | empty | error
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ pages: 1 });

  const loadProperties = useCallback(async (appliedFilters, pageNum) => {
    setStatus('loading');
    try {
      const cleanFilters = Object.fromEntries(
        Object.entries(appliedFilters).filter(([, v]) => v !== '' && v !== undefined)
      );
      const data = await fetchProperties({ ...cleanFilters, page: pageNum });
      setProperties(data.properties);
      setPagination(data.pagination);
      setStatus(data.properties.length === 0 ? 'empty' : 'success');
    } catch {
      setStatus('error');
    }
  }, []);

  // Run on mount and whenever filters/page change
  useEffect(() => {
    loadProperties(filters, page);
  }, [filters, page, loadProperties]);

  const handleApplyFilters = (newFilters) => {
    setPage(1);
    setFilters(newFilters);
  };

  return (
    <div className="page-with-sidebar">
      <FilterSidebar onApply={handleApplyFilters} />

      <div className="feed-area">
        <h1 className="page-title">Browse properties</h1>

        {status === 'loading' && <Loader label="Loading properties..." />}
        {status === 'error' && (
          <ErrorState
            message="We couldn't load properties right now."
            onRetry={() => loadProperties(filters, page)}
          />
        )}
        {status === 'empty' && <EmptyState message="No properties match your search yet." />}

        {status === 'success' && (
          <>
            <div className="property-grid">
              {properties.map((p) => (
                <PropertyCard key={p._id} property={p} />
              ))}
            </div>

            {pagination.pages > 1 && (
              <div className="pagination">
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </button>
                <span>
                  Page {page} of {pagination.pages}
                </span>
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={page >= pagination.pages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
