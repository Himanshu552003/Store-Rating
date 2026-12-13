import { useState } from 'react';

// fields: [{ name, placeholder, type: 'text' | 'select', options: [{ value, label }] }]
function FilterBar({ fields, onSearch }) {
  const emptyValues = {};
  fields.forEach((field) => {
    emptyValues[field.name] = '';
  });

  const [values, setValues] = useState(emptyValues);

  const handleChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(values);
  };

  const handleReset = () => {
    setValues(emptyValues);
    onSearch(emptyValues);
  };

  return (
    <form className="filter-bar" onSubmit={handleSubmit}>
      {fields.map((field) =>
        field.type === 'select' ? (
          <select key={field.name} name={field.name} value={values[field.name]} onChange={handleChange}>
            <option value="">{field.placeholder}</option>
            {field.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            key={field.name}
            type="text"
            name={field.name}
            placeholder={field.placeholder}
            value={values[field.name]}
            onChange={handleChange}
          />
        )
      )}
      <button type="submit" className="btn btn-primary">
        Search
      </button>
      <button type="button" className="btn btn-outline" onClick={handleReset}>
        Reset
      </button>
    </form>
  );
}

export default FilterBar;
