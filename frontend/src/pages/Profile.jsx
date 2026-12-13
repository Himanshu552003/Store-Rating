import { useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../api/services';
import { getErrorMessage, getFieldErrors } from '../api/axios';
import { ROLE_LABELS } from '../utils/constants';
import { validateAddress, validateFields, validateName } from '../utils/validation';
import Avatar from '../components/Avatar';
import FormField from '../components/FormField';
import Alert from '../components/Alert';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_SIZE = 2 * 1024 * 1024;

function Profile() {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({ name: user.name, address: user.address });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    const newErrors = validateFields(form, { name: validateName, address: validateAddress });
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSaving(true);
    try {
      const res = await authService.updateProfile({ name: form.name.trim(), address: form.address.trim() });
      updateUser(res.data.user);
      setMessage({ type: 'success', text: res.data.message });
    } catch (error) {
      setErrors(getFieldErrors(error));
      setMessage({ type: 'error', text: getErrorMessage(error) });
    } finally {
      setSaving(false);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    e.target.value = ''; // allows choosing the same file again
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setMessage({ type: 'error', text: 'Only JPG, PNG, WEBP or GIF images are allowed' });
      return;
    }
    if (file.size > MAX_SIZE) {
      setMessage({ type: 'error', text: 'Image must be smaller than 2 MB' });
      return;
    }

    setUploading(true);
    setMessage({ type: '', text: '' });
    try {
      const res = await authService.uploadAvatar(file);
      updateUser(res.data.user);
      setMessage({ type: 'success', text: res.data.message });
    } catch (error) {
      setMessage({ type: 'error', text: getErrorMessage(error) });
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePhoto = async () => {
    setUploading(true);
    setMessage({ type: '', text: '' });
    try {
      const res = await authService.removeAvatar();
      updateUser(res.data.user);
      setMessage({ type: 'success', text: res.data.message });
    } catch (error) {
      setMessage({ type: 'error', text: getErrorMessage(error) });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="card form-card">
      <h2>Edit Profile</h2>

      <Alert type={message.type} message={message.text} />

      <div className="profile-photo">
        <Avatar user={user} size={88} />
        <div className="profile-photo-actions">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            hidden
          />
          <button
            type="button"
            className="btn btn-primary btn-small"
            onClick={() => fileInputRef.current.click()}
            disabled={uploading}
          >
            {uploading ? 'Please wait...' : user.avatar ? 'Change Photo' : 'Upload Photo'}
          </button>
          {user.avatar && (
            <button type="button" className="btn btn-outline btn-small" onClick={handleRemovePhoto} disabled={uploading}>
              Remove
            </button>
          )}
          <span className="muted">JPG, PNG, WEBP or GIF. Max 2 MB.</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <FormField label="Full Name" name="name" value={form.name} onChange={handleChange} error={errors.name} />
        <FormField label="Email" name="email" value={user.email} disabled />
        <FormField label="Role" name="role" value={ROLE_LABELS[user.role]} disabled />
        <FormField
          label="Address"
          name="address"
          as="textarea"
          value={form.address}
          onChange={handleChange}
          error={errors.address}
          maxLength={400}
        />
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}

export default Profile;
