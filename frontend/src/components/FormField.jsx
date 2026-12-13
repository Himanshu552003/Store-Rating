// label + input/textarea/select + error message
function FormField({ label, name, type = 'text', value, onChange, error, as = 'input', children, ...rest }) {
  let field;

  if (as === 'textarea') {
    field = <textarea id={name} name={name} value={value} onChange={onChange} rows={3} {...rest} />;
  } else if (as === 'select') {
    field = (
      <select id={name} name={name} value={value} onChange={onChange} {...rest}>
        {children}
      </select>
    );
  } else {
    field = <input id={name} name={name} type={type} value={value} onChange={onChange} {...rest} />;
  }

  return (
    <div className={`form-group ${error ? 'has-error' : ''}`}>
      <label htmlFor={name}>{label}</label>
      {field}
      {error && <span className="error-text">{error}</span>}
    </div>
  );
}

export default FormField;
