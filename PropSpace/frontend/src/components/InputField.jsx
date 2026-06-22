export default function InputField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  placeholder = '',
  required = false,
  as = 'input',
  options = [],
  ...rest
}) {
  return (
    <div className="field">
      {label && (
        <label htmlFor={name} className="field-label">
          {label} {required && <span className="required-mark">*</span>}
        </label>
      )}

      {as === 'textarea' ? (
        <textarea
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`field-input ${error ? 'field-input-error' : ''}`}
          rows={4}
          {...rest}
        />
      ) : as === 'select' ? (
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          className={`field-input ${error ? 'field-input-error' : ''}`}
          {...rest}
        >
          <option value="">Select {label?.toLowerCase()}</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`field-input ${error ? 'field-input-error' : ''}`}
          {...rest}
        />
      )}

      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
