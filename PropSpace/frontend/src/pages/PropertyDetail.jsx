import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchPropertyById } from '../api/propertyApi';
import { Loader, ErrorState } from '../components/StateBlocks';

export default function PropertyDetail() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      setStatus('loading');
      try {
        const data = await fetchPropertyById(id);
        if (isMounted) {
          setProperty(data.property);
          setStatus('success');
        }
      } catch {
        if (isMounted) setStatus('error');
      }
    };

    load();
    return () => {
      isMounted = false;
    };
  }, [id]);

  if (status === 'loading') return <Loader label="Loading property..." />;
  if (status === 'error' || !property)
    return <ErrorState message="Property not found or no longer available." />;

  return (
    <div className="detail-page">
      <Link to="/" className="back-link">
        &larr; Back to listings
      </Link>

      <div className="detail-gallery">
        {(property.images.length ? property.images : ['https://placehold.co/800x500?text=PropSpace']).map(
          (img, idx) => (
            <img
              key={idx}
              src={img}
              alt={`${property.title} ${idx + 1}`}
              className="detail-image"
              onError={(e) => {
                e.currentTarget.src = 'https://placehold.co/800x500?text=No+Image';
              }}
            />
          )
        )}
      </div>

      <h1>{property.title}</h1>
      <p className="detail-location">
        {property.city}, {property.country} &middot; {property.propertyType}
      </p>
      <p className="detail-price">${Number(property.price).toLocaleString()}</p>
      <p className="detail-description">{property.description}</p>

      {property.owner?.username && (
        <p className="detail-owner">Listed by {property.owner.username}</p>
      )}
    </div>
  );
}
