import { useState } from 'react';
import { authService } from '../api/services';
import { getErrorMessage, getFieldErrors } from '../api/axios';
import { validatePassword } from '../utils/validation';
import FormField from '../components/FormField';
import Alert from '../components/Alert';

const initialForm = { currentPassword: '', newPassword: '', confirmPassword: '' };

function ChangePassword() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    const newErrors = {};
    if (!form.currentPassword) newErrors.currentPassword = 'Current password is required';
    const passwordError = validatePassword(form.newPassword);
    if (passwordError) newErrors.newPassword = passwordError;
    if (form.newPassword !== form.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await authService.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setForm(initialForm);
      setMessage({ type: 'success', text: res.data.message });
    } catch (error) {
      setErrors(getFieldErrors(error));
      setMessage({ type: 'error', text: getErrorMessage(error) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card form-card">
      <h2>Change Password</h2>

      <Alert type={message.type} message={message.text} />

      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="Current Password"
          name="currentPassword"
          type="password"
          value={form.currentPassword}
          onChange={handleChange}
          error={errors.currentPassword}
        />
        <FormField
          label="New Password"
          name="newPassword"
          type="password"
          value={form.newPassword}
          onChange={handleChange}
          error={errors.newPassword}
          placeholder="8-16 chars, 1 uppercase, 1 special character"
        />
        <FormField
          label="Confirm New Password"
          name="confirmPassword"
          type="password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}

export default ChangePassword;
