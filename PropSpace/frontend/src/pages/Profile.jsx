import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile as updateProfileApi, changePassword as changePasswordApi } from '../api/authApi';
import InputField from '../components/InputField';

export default function Profile() {
  const { user, updateUserInContext } = useAuth();

  const [profileForm, setProfileForm] = useState({
    username: user.username,
    phone: user.phone || '',
    avatarUrl: user.avatarUrl || '',
  });
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
  const [profileSaving, setProfileSaving] = useState(false);

  const [pwForm, setPwForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [pwErrors, setPwErrors] = useState({});
  const [pwMsg, setPwMsg] = useState({ type: '', text: '' });
  const [pwSaving, setPwSaving] = useState(false);

  const handleProfileChange = (e) =>
    setProfileForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMsg({ type: '', text: '' });
    setProfileSaving(true);
    try {
      const { user: updated } = await updateProfileApi(profileForm);
      updateUserInContext(updated);
      setProfileMsg({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setProfileMsg({
        type: 'error',
        text: err?.response?.data?.message || 'Failed to update profile.',
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePwChange = (e) => {
    setPwForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setPwErrors((prev) => ({ ...prev, [e.target.name]: undefined }));
  };

  const validatePw = () => {
    const next = {};
    if (!pwForm.oldPassword) next.oldPassword = 'Current password is required';
    if (pwForm.newPassword.length < 6) next.newPassword = 'New password must be at least 6 characters';
    if (pwForm.newPassword !== pwForm.confirmPassword) next.confirmPassword = 'Passwords do not match';
    setPwErrors(next);
    return Object.keys(next).length === 0;
  };

  const handlePwSubmit = async (e) => {
    e.preventDefault();
    setPwMsg({ type: '', text: '' });
    if (!validatePw()) return;

    setPwSaving(true);
    try {
      await changePasswordApi({ oldPassword: pwForm.oldPassword, newPassword: pwForm.newPassword });
      setPwMsg({ type: 'success', text: 'Password updated successfully.' });
      setPwForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwMsg({
        type: 'error',
        text: err?.response?.data?.message || 'Failed to update password.',
      });
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="profile-page">
      <h1 className="page-title">Account settings</h1>

      <section className="profile-section">
        <h2>Profile</h2>
        <form onSubmit={handleProfileSubmit}>
          <InputField
            label="Username"
            name="username"
            value={profileForm.username}
            onChange={handleProfileChange}
          />
          <InputField
            label="Phone number"
            name="phone"
            value={profileForm.phone}
            onChange={handleProfileChange}
          />
          <InputField
            label="Avatar URL"
            name="avatarUrl"
            value={profileForm.avatarUrl}
            onChange={handleProfileChange}
          />
          {profileMsg.text && (
            <p className={profileMsg.type === 'error' ? 'field-error' : 'field-success'}>
              {profileMsg.text}
            </p>
          )}
          <button type="submit" className="btn btn-primary" disabled={profileSaving}>
            {profileSaving ? 'Saving...' : 'Save profile'}
          </button>
        </form>
      </section>

      <section className="profile-section">
        <h2>Change password</h2>
        <form onSubmit={handlePwSubmit}>
          <InputField
            label="Current password"
            name="oldPassword"
            type="password"
            value={pwForm.oldPassword}
            onChange={handlePwChange}
            error={pwErrors.oldPassword}
          />
          <InputField
            label="New password"
            name="newPassword"
            type="password"
            value={pwForm.newPassword}
            onChange={handlePwChange}
            error={pwErrors.newPassword}
          />
          <InputField
            label="Confirm new password"
            name="confirmPassword"
            type="password"
            value={pwForm.confirmPassword}
            onChange={handlePwChange}
            error={pwErrors.confirmPassword}
          />
          {pwMsg.text && (
            <p className={pwMsg.type === 'error' ? 'field-error' : 'field-success'}>{pwMsg.text}</p>
          )}
          <button type="submit" className="btn btn-primary" disabled={pwSaving}>
            {pwSaving ? 'Updating...' : 'Update password'}
          </button>
        </form>
      </section>
    </div>
  );
}
