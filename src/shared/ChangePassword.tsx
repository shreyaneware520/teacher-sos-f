import React from 'react';
import { api } from './api';
import { useAuth } from './auth';
import { useAction } from './hooks';
import { Banner, Button, Card, Field, Input } from './ui';

const blank = { currentPassword: '', newPassword: '', repeat: '' };
export function ChangePassword() {
  const { replaceToken, user } = useAuth();
  const { busy, error, setError, run } = useAction();
  const [form, setForm] = React.useState(blank);
  const [saved, setSaved] = React.useState(false);
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setSaved(false);
    if (form.newPassword.length < 10) { setError('The new password must have at least 10 characters.'); return; }
    if (form.newPassword !== form.repeat) { setError('The two new passwords are not the same.'); return; }
    void run(async () => {
      const { token } = await api<{ token: string }>('/auth/change-password', { method: 'POST', body: { currentPassword: form.currentPassword, newPassword: form.newPassword } });
      replaceToken(token);
      setForm(blank);
      setSaved(true);
    });
  };
  const field = (key: keyof typeof blank, label: string, autoComplete: string, hint?: string) => (
    <Field label={label} hint={hint}><Input type="password" autoComplete={autoComplete} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} /></Field>
  );
  return (
    <Card title="Change password">
      <form onSubmit={submit} className="grid max-w-md gap-4">
        <input type="text" name="username" autoComplete="username" value={user?.email || ''} readOnly hidden />
        <Banner>{error}</Banner>
        {saved && <Banner tone="good">Password changed. Other devices need to sign in again.</Banner>}
        {field('currentPassword', 'Current password', 'current-password')}
        {field('newPassword', 'New password', 'new-password', 'At least 10 characters. It also becomes your mobile app password.')}
        {field('repeat', 'Repeat new password', 'new-password')}
        <div><Button type="submit" busy={!!busy}>Change password</Button></div>
      </form>
    </Card>
  );
}
