import { useState } from 'react';
import InputField from './InputField';

const PROPERTY_TYPES = ['Apartment', 'House', 'Studio'];

const emptyForm = {
  title: '',
  description: '',
  price: '',
  city: '',
  country: '',
  propertyType: '',
  imagesText: '',
};

export default function PropertyForm({ initialValues = {}, onSubmit, submitLabel = 'Save listing' }) {
  const [form, setForm] = useState({
    ...emptyForm,
    ...initialValues,
    imagesText: (initialValues.images || []).join(', '),
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  // Prevent submission of incomplete/broken data before hitting the network
  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Title is required';
    if (!form.description.trim()) next.description = 'Description is required';
    if (form.price === '' || isNaN(form.price) || Number(form.price) < 0) {
      next.price = 'Enter a valid, non-negative price';
    }
    if (!form.city.trim()) next.city = 'City is required';
    if (!form.country.trim()) next.country = 'Country is required';
    if (!PROPERTY_TYPES.includes(form.propertyType)) next.propertyType = 'Select a property type';

    const urls = form.imagesText
      .split(',')
      .map((u) => u.trim())
      .filter(Boolean);
    const badUrl = urls.find((u) => !/^https?:\/\/.+/i.test(u));
    if (badUrl) next.imagesText = `Invalid image URL: ${badUrl}`;

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    const images = form.imagesText
      .split(',')
      .map((u) => u.trim())
      .filter(Boolean);

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      city: form.city.trim(),
      country: form.country.trim(),
      propertyType: form.propertyType,
      images,
    };

    setSubmitting(true);
    try {
      await onSubmit(payload);
    } catch (err) {
      setSubmitError(err?.response?.data?.message || 'Failed to save listing. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="property-form" onSubmit={handleSubmit}>
      <InputField
        label="Title"
        name="title"
        value={form.title}
        onChange={handleChange}
        error={errors.title}
        required
      />
      <InputField
        label="Description"
        name="description"
        as="textarea"
        value={form.description}
        onChange={handleChange}
        error={errors.description}
        required
      />

      <div className="form-row">
        <InputField
          label="Price (CFA)"
          name="price"
          type="number"
          min="0"
          value={form.price}
          onChange={handleChange}
          error={errors.price}
          required
        />
        <InputField
          label="Property type"
          name="propertyType"
          as="select"
          options={PROPERTY_TYPES}
          value={form.propertyType}
          onChange={handleChange}
          error={errors.propertyType}
          required
        />
      </div>

      <div className="form-row">
        <InputField
          label="City"
          name="city"
          value={form.city}
          onChange={handleChange}
          error={errors.city}
          required
        />
        <InputField
          label="Country"
          name="country"
          value={form.country}
          onChange={handleChange}
          error={errors.country}
          required
        />
      </div>

      <InputField
        label="Image URLs (comma-separated)"
        name="imagesText"
        value={form.imagesText}
        onChange={handleChange}
        error={errors.imagesText}
        placeholder="https://example.com/img1.jpg, https://example.com/img2.jpg"
      />

      {submitError && <p className="field-error">{submitError}</p>}

      <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
        {submitting ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}
