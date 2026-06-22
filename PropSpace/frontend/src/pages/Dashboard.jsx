import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchMyProperties, deleteProperty } from '../api/propertyApi';
import PropertyCard from '../components/PropertyCard';
import { Loader, EmptyState, ErrorState } from '../components/StateBlocks';

export default function Dashboard() {
  const [properties, setProperties] = useState([]);
  const [status, setStatus] = useState('loading');
  const navigate = useNavigate();

  const loadMine = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await fetchMyProperties();
      setProperties(data.properties);
      setStatus(data.properties.length === 0 ? 'empty' : 'success');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadMine();
  }, [loadMine]);

  const handleEdit = (property) => {
    navigate(`/properties/${property._id}/edit`);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this listing permanently?')) return;
    try {
      await deleteProperty(id);
      setProperties((prev) => prev.filter((p) => p._id !== id));
    } catch {
      window.alert('Failed to delete listing. Please try again.');
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1 className="page-title">My Listings</h1>
        <button className="btn btn-primary" onClick={() => navigate('/properties/new')}>
          + Add Listing
        </button>
      </div>

      {status === 'loading' && <Loader label="Loading your listings..." />}
      {status === 'error' && <ErrorState message="Couldn't load your listings." onRetry={loadMine} />}
      {status === 'empty' && (
        <EmptyState message="You haven't listed any properties yet. Add your first listing!" />
      )}

      {status === 'success' && (
        <div className="property-grid">
          {properties.map((p) => (
            <PropertyCard
              key={p._id}
              property={p}
              isOwner
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
