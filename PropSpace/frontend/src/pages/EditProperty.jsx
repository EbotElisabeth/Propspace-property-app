import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PropertyForm from '../components/PropertyForm';
import { fetchPropertyById, updateProperty } from '../api/propertyApi';
import { Loader, ErrorState } from '../components/StateBlocks';

export default function EditProperty() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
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

  const handleSubmit = async (payload) => {
    await updateProperty(id, payload);
    navigate('/dashboard');
  };

  if (status === 'loading') return <Loader label="Loading listing..." />;
  if (status === 'error' || !property)
    return <ErrorState message="Couldn't load this listing for editing." />;

  return (
    <div className="form-page">
      <h1 className="page-title">Edit listing</h1>
      <PropertyForm initialValues={property} onSubmit={handleSubmit} submitLabel="Save changes" />
    </div>
  );
}
