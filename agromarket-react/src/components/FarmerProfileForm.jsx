// src/components/FarmerProfileForm.jsx — фермер редактирует свой профиль (PUT /api/farmers/me).
// id не отправляем: сервер меняет профиль того, кто вошёл.
import { useState } from 'react';
import { apiFetch, errorMessages } from '../api';

export default function FarmerProfileForm({ farmer, onSaved }) {
  const [bio, setBio] = useState(farmer.bio ?? '');
  const [region, setRegion] = useState(farmer.region ?? '');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState([]);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setErrors([]);
    setSaved(false);
    try {
      const updated = await apiFetch('/farmers/me', {
        method: 'PUT',
        body: JSON.stringify({ bio, region }),
      });
      setSaved(true);
      onSaved?.(updated);
    } catch (err) {
      setErrors(errorMessages(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit} aria-label="Мой профиль">
      <h2>Мой профиль</h2>
      <label htmlFor="farmer-region">Регион</label>
      <input id="farmer-region" maxLength={100} value={region} onChange={(e) => setRegion(e.target.value)} />

      <label htmlFor="farmer-bio">О себе</label>
      <textarea id="farmer-bio" rows="3" maxLength={1000} value={bio} onChange={(e) => setBio(e.target.value)} />

      {errors.length > 0 && (
        <div role="alert" className="msg-err">
          {errors.map((m) => <p key={m}>{m}</p>)}
        </div>
      )}
      {saved && <p role="status" className="msg-ok">Профиль сохранён</p>}
      <button type="submit" disabled={saving}>{saving ? 'Сохраняем…' : 'Сохранить профиль'}</button>
    </form>
  );
}
