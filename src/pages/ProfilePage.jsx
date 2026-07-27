import { useEffect, useState } from 'react';
import { authApi, photosApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export default function ProfilePage() {
  const { user, updateUserLocal, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [photoCount, setPhotoCount] = useState(0);
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
  const [pwdMsg, setPwdMsg] = useState({ type: '', text: '' });
  const [pwd, setPwd] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [saving, setSaving] = useState(false);
  const [changingPwd, setChangingPwd] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
    setEmail(user?.email || '');
  }, [user]);

  useEffect(() => {
    photosApi.stats().then(({ data }) => setPhotoCount(data.totalPhotos));
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setProfileMsg({ type: '', text: '' });
    try {
      const { data } = await authApi.updateProfile({ name, email });
      updateUserLocal(data.user);
      setProfileMsg({ type: 'success', text: 'Profile updated' });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setChangingPwd(true);
    setPwdMsg({ type: '', text: '' });
    try {
      await authApi.changePassword(pwd);
      setPwd({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPwdMsg({ type: 'success', text: 'Password changed' });
      await refreshUser();
    } catch (err) {
      setPwdMsg({ type: 'error', text: err.message });
    } finally {
      setChangingPwd(false);
    }
  };

  return (
    <div className="page container page--narrow">
      <header className="page-header">
        <div>
          <h1>Profile</h1>
          <p className="page-header__sub">Manage your account</p>
        </div>
      </header>

      <div className="profile-stats">
        <span className="badge">{user?.role}</span>
        <span>{photoCount} photos uploaded</span>
      </div>

      <section className="panel">
        <h2>Account details</h2>
        <Alert
          type={profileMsg.type || 'info'}
          message={profileMsg.text}
          onClose={() => setProfileMsg({ type: '', text: '' })}
        />
        <form onSubmit={saveProfile} className="stack-form">
          <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button type="submit" variant="primary" loading={saving}>
            Save changes
          </Button>
        </form>
      </section>

      <section className="panel">
        <h2>Change password</h2>
        <Alert
          type={pwdMsg.type || 'info'}
          message={pwdMsg.text}
          onClose={() => setPwdMsg({ type: '', text: '' })}
        />
        <form onSubmit={changePassword} className="stack-form">
          <Input
            label="Current password"
            type="password"
            value={pwd.currentPassword}
            onChange={(e) => setPwd((p) => ({ ...p, currentPassword: e.target.value }))}
          />
          <Input
            label="New password"
            type="password"
            value={pwd.newPassword}
            onChange={(e) => setPwd((p) => ({ ...p, newPassword: e.target.value }))}
          />
          <Input
            label="Confirm new password"
            type="password"
            value={pwd.confirmPassword}
            onChange={(e) => setPwd((p) => ({ ...p, confirmPassword: e.target.value }))}
          />
          <Button type="submit" variant="secondary" loading={changingPwd}>
            Update password
          </Button>
        </form>
      </section>
    </div>
  );
}
