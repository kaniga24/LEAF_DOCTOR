import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../services/api';
import type { User } from '../types';
import { formatDate } from '../utils/format';
import { FadeSection } from '../components/MotionPrimitives';

export function SettingsPage() {
  const { user, setUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [organization, setOrganization] = useState(user?.organization || '');
  const [roleLabel, setRoleLabel] = useState(user?.role_label || 'Grower');
  const [farmNotes, setFarmNotes] = useState(user?.farm_notes || '');

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMessage(null);
    setProfileError(null);
    try {
      const data = await apiFetch<{ user: User }>('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          name: name.trim(),
          organization: organization.trim(),
          role_label: roleLabel.trim(),
          farm_notes: farmNotes.trim(),
        }),
      });
      setUser(data.user);
      setProfileMessage('Profile details updated.');
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPassword(true);
    setPasswordMessage(null);
    setPasswordError(null);
    try {
      await apiFetch('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setPasswordMessage('Password changed successfully.');
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Unable to change password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <FadeSection className="max-w-3xl space-y-8">
      <div className="space-y-1">
        <h2 className="font-display text-2xl font-semibold text-[#103A2B] tracking-tight">
          Account Settings
        </h2>
        <p className="text-sm text-[#526056]">
          Manage your profile details displayed on exported PDF assessment reports and update your
          password.
        </p>
      </div>

      {/* Profile Management */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-white border border-[#DCE2DA] rounded-lg p-6 sm:p-8 space-y-5"
      >
        <div className="border-b border-[#E6EBE4] pb-3">
          <h3 className="font-display text-base font-semibold text-[#202A24]">Profile Details</h3>
          <p className="text-xs text-[#758078] mt-0.5">
            Member since {user ? formatDate(user.created_at) : '—'}
          </p>
        </div>

        {profileMessage && (
          <div className="px-4 py-2.5 text-sm text-[#174B35] bg-[#EAF0E8] rounded-md">
            {profileMessage}
          </div>
        )}
        {profileError && (
          <div className="px-4 py-2.5 text-sm text-[#A84338] bg-[#FDF3F2] border border-[#E8C5C1] rounded-md">
            {profileError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="profile-name" className="block text-sm font-medium text-[#202A24]">
              Full name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCE2DA] rounded-md focus:outline-none focus:border-[#174B35]"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="profile-email" className="block text-sm font-medium text-[#202A24]">
              Email address
            </label>
            <input
              id="profile-email"
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full px-3.5 py-2 text-sm bg-[#F7F8F5] text-[#758078] border border-[#DCE2DA] rounded-md cursor-not-allowed"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="profile-org" className="block text-sm font-medium text-[#202A24]">
              Farm or organization
            </label>
            <input
              id="profile-org"
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="Optional"
              className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCE2DA] rounded-md focus:outline-none focus:border-[#174B35]"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="profile-role" className="block text-sm font-medium text-[#202A24]">
              Role
            </label>
            <select
              id="profile-role"
              value={roleLabel}
              onChange={(e) => setRoleLabel(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCE2DA] rounded-md focus:outline-none focus:border-[#174B35]"
            >
              <option value="Grower">Grower</option>
              <option value="Agronomist">Agronomist</option>
              <option value="Greenhouse Manager">Greenhouse Manager</option>
              <option value="Researcher">Researcher</option>
              <option value="Student / Educator">Student / Educator</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="profile-notes" className="block text-sm font-medium text-[#202A24]">
            Field or plot notes
          </label>
          <textarea
            id="profile-notes"
            rows={3}
            value={farmNotes}
            onChange={(e) => setFarmNotes(e.target.value)}
            placeholder="Optional notes about your crops, climate zone, or growing beds…"
            className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCE2DA] rounded-md focus:outline-none focus:border-[#174B35]"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingProfile}
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#174B35] hover:bg-[#103A2B] disabled:opacity-60 rounded-md transition-colors"
          >
            {savingProfile ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </form>

      {/* Password Update */}
      <form
        onSubmit={handleChangePassword}
        className="bg-white border border-[#DCE2DA] rounded-lg p-6 sm:p-8 space-y-5"
      >
        <div className="border-b border-[#E6EBE4] pb-3">
          <h3 className="font-display text-base font-semibold text-[#202A24]">Security</h3>
          <p className="text-xs text-[#758078] mt-0.5">
            Passwords are stored using salted scrypt cryptographic hashing.
          </p>
        </div>

        {passwordMessage && (
          <div className="px-4 py-2.5 text-sm text-[#174B35] bg-[#EAF0E8] rounded-md">
            {passwordMessage}
          </div>
        )}
        {passwordError && (
          <div className="px-4 py-2.5 text-sm text-[#A84338] bg-[#FDF3F2] border border-[#E8C5C1] rounded-md">
            {passwordError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="pw-current" className="block text-sm font-medium text-[#202A24]">
              Current password
            </label>
            <input
              id="pw-current"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCE2DA] rounded-md focus:outline-none focus:border-[#174B35]"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="pw-new" className="block text-sm font-medium text-[#202A24]">
              New password
            </label>
            <input
              id="pw-new"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full px-3.5 py-2 text-sm bg-white border border-[#DCE2DA] rounded-md focus:outline-none focus:border-[#174B35]"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingPassword}
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#174B35] hover:bg-[#103A2B] disabled:opacity-60 rounded-md transition-colors"
          >
            {savingPassword ? 'Updating…' : 'Update Password'}
          </button>
        </div>
      </form>
    </FadeSection>
  );
}
