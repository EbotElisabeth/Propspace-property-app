import { Link } from 'react-router-dom';

export default function PropertyCard({ property, isOwner = false, onEdit, onDelete }) {
  const cover =
    property.images && property.images.length > 0
      ? property.images[0]
      : 'https://placehold.co/400x260?text=PropSpace';

  return (
    <div className="property-card">
      <Link to={`/properties/${property._id}`} className="property-card-image-link">
        <img
          src={cover}
          alt={property.title}
          className="property-card-image"
          onError={(e) => {
            e.currentTarget.src = 'https://placehold.co/400x260?text=No+Image';
          }}
        />
        <span className="property-card-badge">{property.propertyType}</span>
      </Link>

      <div className="property-card-body">
        <h3 className="property-card-title">{property.title}</h3>
        <p className="property-card-location">
          {property.city}, {property.country}
        </p>
        <p className="property-card-price">{Number(property.price).toLocaleString()}CFA</p>

        {isOwner && (
          <div className="property-card-actions">
            <button className="btn btn-secondary btn-sm" onClick={() => onEdit(property)}>
              Edit
            </button>
            <button className="btn btn-danger btn-sm" onClick={() => onDelete(property._id)}>
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
