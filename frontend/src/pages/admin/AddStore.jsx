import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminService } from '../../api/services';
import { getErrorMessage, getFieldErrors } from '../../api/axios';
import { validateAddress, validateEmail, validateFields, validateStoreName } from '../../utils/validation';
import FormField from '../../components/FormField';
import Alert from '../../components/Alert';

const initialForm = { name: '', email: '', address: '', ownerId: '' };

function AddStore() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [owners, setOwners] = useState([]);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // store owners who don't have a store yet
  useEffect(() => {
    adminService
      .getAvailableOwners()
      .then((res) => setOwners(res.data.owners))
      .catch((err) => setServerError(getErrorMessage(err)));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const newErrors = validateFields(form, {
      name: validateStoreName,
      email: validateEmail,
      address: validateAddress,
    });
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    try {
      await adminService.createStore({
        name: form.name.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        ownerId: form.ownerId ? Number(form.ownerId) : null,
      });
      navigate('/admin/stores');
    } catch (error) {
      setErrors(getFieldErrors(error));
      setServerError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card form-card">
      <h2>Add New Store</h2>

      <Alert message={serverError} />

      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="Store Name"
          name="name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
          placeholder="20 to 60 characters"
          maxLength={60}
        />
        <FormField
          label="Store Email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />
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
          label="Store Owner (optional)"
          name="ownerId"
          as="select"
          value={form.ownerId}
          onChange={handleChange}
          error={errors.ownerId}
        >
          <option value="">-- No owner --</option>
          {owners.map((owner) => (
            <option key={owner.id} value={owner.id}>
              {owner.name} ({owner.email})
            </option>
          ))}
        </FormField>
        {owners.length === 0 && (
          <p className="hint">
            No free store owners available. <Link to="/admin/users/new">Create a user</Link> with the Store Owner role
            first.
          </p>
        )}

        <div className="form-actions">
          <Link to="/admin/stores" className="btn btn-outline">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : 'Add Store'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddStore;
