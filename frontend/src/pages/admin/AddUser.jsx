import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminService } from '../../api/services';
import { getErrorMessage, getFieldErrors } from '../../api/axios';
import { ROLE_LABELS } from '../../utils/constants';
import { validateAddress, validateEmail, validateFields, validateName, validatePassword } from '../../utils/validation';
import FormField from '../../components/FormField';
import Alert from '../../components/Alert';

const initialForm = { name: '', email: '', address: '', password: '', role: 'USER' };

function AddUser() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const newErrors = validateFields(form, {
      name: validateName,
      email: validateEmail,
      address: validateAddress,
      password: validatePassword,
    });
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    try {
      await adminService.createUser({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
      });
      navigate('/admin/users');
    } catch (error) {
      setErrors(getFieldErrors(error));
      setServerError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card form-card">
      <h2>Add New User</h2>

      <Alert message={serverError} />

      <form onSubmit={handleSubmit} noValidate>
        <FormField label="Full Name" name="name" value={form.name} onChange={handleChange} error={errors.name} />
        <FormField label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} />
        <FormField
          label="Address"
          name="address"
          as="textarea"
          value={form.address}
          onChange={handleChange}
          error={errors.address}
          maxLength={400}
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          placeholder="8-16 chars, 1 uppercase, 1 special character"
        />
        <FormField label="Role" name="role" as="select" value={form.role} onChange={handleChange} error={errors.role}>
          {Object.keys(ROLE_LABELS).map((role) => (
            <option key={role} value={role}>
              {ROLE_LABELS[role]}
            </option>
          ))}
        </FormField>

        <div className="form-actions">
          <Link to="/admin/users" className="btn btn-outline">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : 'Add User'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddUser;
