import { useNavigate } from 'react-router-dom';
import PropertyForm from '../components/PropertyForm';
import { createProperty } from '../api/propertyApi';

export default function NewProperty() {
  const navigate = useNavigate();

  const handleSubmit = async (payload) => {
    await createProperty(payload);
    navigate('/dashboard');
  };

  return (
    <div className="form-page">
      <h1 className="page-title">Add a new listing</h1>
      <PropertyForm onSubmit={handleSubmit} submitLabel="Create listing" />
    </div>
  );
}
