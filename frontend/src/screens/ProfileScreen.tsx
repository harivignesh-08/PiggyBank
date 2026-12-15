import React, { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Edit3,
  Eye,
  EyeOff,
  Hash,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  User,
} from 'lucide-react';
import { computeInitials } from '../components/AppShell';
import { Modal } from '../components/Modal';
import { usePiggyBank } from '../context/PiggyBankContext';

function formatMemberSince(raw?: string | null): string {
  if (!raw) return 'Dec 2026';
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return 'Dec 2026';
  return parsed.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export const ProfileScreen: React.FC = () => {
  const {
    userProfile,
    isLoading,
    isActionLoading,
    errorMessage,
    infoMessage,
    loadProfile,
    updateProfile,
    changePassword,
    clearMessages,
    logout,
  } = usePiggyBank();

  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  // Edit profile state
  const [editName, setEditName] = useState('');
  const [editNumber, setEditNumber] = useState('');

  // Change password state
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  useEffect(() => {
    if (showEditModal && userProfile) {
      setEditName(userProfile.name);
      setEditNumber(userProfile.number);
    }
  }, [showEditModal, userProfile]);

  useEffect(() => {
    if (showPasswordModal) {
      setCurrentPw('');
      setNewPw('');
      setConfirmPw('');
      setShowCurrentPw(false);
      setShowNewPw(false);
      setShowConfirmPw(false);
    }
  }, [showPasswordModal]);

  const closeEditModal = () => {
    clearMessages();
    setShowEditModal(false);
  };

  const closePasswordModal = () => {
    clearMessages();
    setShowPasswordModal(false);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await updateProfile(editName, editNumber);
    if (ok) {
      setShowEditModal(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await changePassword(currentPw, newPw, confirmPw);
    if (ok) {
      setShowPasswordModal(false);
    }
  };

  const initials = computeInitials(userProfile?.name);
  const hasOpenFormModal = showEditModal || showPasswordModal;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Curved Green Header + Overlapping Avatar */}
      <div className="rounded-3xl bg-white border border-[#E5EFE8] overflow-hidden shadow-2xs">
        <div className="relative h-32 sm:h-36 bg-gradient-to-r from-[#0D7C39] via-[#149A48] to-[#22B55A] overflow-hidden">
          <div className="absolute -right-8 -top-8 w-44 h-44 rounded-full bg-white/10" />
          <div className="absolute left-8 bottom-2 w-24 h-24 rounded-full bg-white/10" />
          <div className="relative z-10 flex items-center justify-center h-20">
            <h2 className="text-xl font-bold text-white">Profile</h2>
          </div>
          <svg
            viewBox="0 0 1440 80"
            className="absolute bottom-0 inset-x-0 w-full h-7"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M0,45 C420,90 1020,-5 1440,50 L1440,80 L0,80 Z" fill="#FFFFFF" />
          </svg>
        </div>

        <div className="px-6 pb-6 -mt-14 relative z-10 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-b from-white to-[#EAF8EF] border-4 border-white shadow-md flex items-center justify-center text-3xl font-extrabold text-[#0D7C39]">
            {initials || <User className="w-10 h-10 text-[#149A48]" />}
          </div>

          {isLoading && !userProfile ? (
            <div className="py-6 space-y-2">
              <div className="w-7 h-7 mx-auto rounded-full border-3 border-[#149A48] border-t-transparent animate-spin" />
              <p className="text-xs text-[#6B7280]">Loading profile from backend...</p>
            </div>
          ) : !userProfile ? (
            <div className="py-6 space-y-3 max-w-sm">
              <h3 className="text-base font-bold text-[#141E18]">Could Not Load Profile</h3>
              <p className="text-xs text-[#6B7280]">
                {errorMessage || 'Unable to connect to PiggyBank backend.'}
              </p>
              <button
                type="button"
                onClick={() => void loadProfile()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#149A48] text-xs font-semibold text-[#149A48] hover:bg-[#EAF8EF] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            </div>
          ) : (
            <>
              <h3 className="text-xl font-extrabold text-[#141E18] mt-3">
                {userProfile.name}
              </h3>
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 mt-1.5 text-xs text-[#6B7280]">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  {userProfile.email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" />
                  {userProfile.number}
                </span>
              </div>

              <span className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#E3F7EA] text-[#0D7C39] text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-[#149A48]" />
                {userProfile.active ? 'Account Active' : 'Account Inactive'}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Feedback banners */}
      {infoMessage && (
        <button
          type="button"
          onClick={clearMessages}
          className="w-full text-left rounded-2xl bg-[#E3F7EA] border border-[#BDEBCB] px-4 py-3 text-xs font-semibold text-[#0D7C39] flex items-center gap-2 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4 text-[#149A48] shrink-0" />
          <span>{infoMessage}</span>
        </button>
      )}
      {errorMessage && userProfile && !hasOpenFormModal && (
        <button
          type="button"
          onClick={clearMessages}
          role="alert"
          className="w-full text-left rounded-2xl bg-[#FCE8E6] border border-[#F5C2BE] px-4 py-3 text-xs font-semibold text-[#C53030] cursor-pointer"
        >
          {errorMessage}
        </button>
      )}

      {userProfile && (
        <>
          {/* Card 1: Account Details */}
          <section className="rounded-3xl bg-white border border-[#E5EFE8] p-5 sm:p-6 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#141E18]">Account Details</h3>
              <button
                type="button"
                onClick={() => {
                  clearMessages();
                  setShowEditModal(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#149A48] hover:bg-[#EAF8EF] transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            </div>

            <div className="divide-y divide-[#E5EFE8]">
              <div className="py-2.5 flex items-center justify-between gap-4 text-sm">
                <span className="inline-flex items-center gap-2.5 text-[#6B7280]">
                  <User className="w-4 h-4" />
                  Full Name
                </span>
                <span className="font-semibold text-[#141E18] text-right truncate">
                  {userProfile.name}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4 text-sm">
                <span className="inline-flex items-center gap-2.5 text-[#6B7280]">
                  <Mail className="w-4 h-4" />
                  Email Address
                </span>
                <span className="font-semibold text-[#141E18] text-right truncate">
                  {userProfile.email}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4 text-sm">
                <span className="inline-flex items-center gap-2.5 text-[#6B7280]">
                  <Phone className="w-4 h-4" />
                  Phone Number
                </span>
                <span className="font-semibold text-[#141E18] text-right truncate">
                  {userProfile.number}
                </span>
              </div>
              {typeof userProfile.id === 'number' && (
                <div className="py-2.5 flex items-center justify-between gap-4 text-sm">
                  <span className="inline-flex items-center gap-2.5 text-[#6B7280]">
                    <Hash className="w-4 h-4" />
                    Member ID
                  </span>
                  <span className="font-semibold text-[#141E18] text-right tabular-nums">
                    #{userProfile.id}
                  </span>
                </div>
              )}
              <div className="py-2.5 flex items-center justify-between gap-4 text-sm">
                <span className="inline-flex items-center gap-2.5 text-[#6B7280]">
                  <Calendar className="w-4 h-4" />
                  Member Since
                </span>
                <span className="font-semibold text-[#141E18] text-right">
                  {formatMemberSince(userProfile.createdAt)}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4 text-sm">
                <span className="inline-flex items-center gap-2.5 text-[#6B7280]">
                  <BadgeCheck className="w-4 h-4" />
                  Status
                </span>
                <span className="font-semibold text-[#0D7C39] text-right">
                  {userProfile.active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </section>

          {/* Card 2: Security */}
          <section className="rounded-3xl bg-white border border-[#E5EFE8] p-5 sm:p-6 space-y-3 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-[#141E18]" />
              <h3 className="text-base font-bold text-[#141E18]">Security</h3>
            </div>
            <div className="border-t border-[#E5EFE8] pt-2 space-y-1">
              <button
                type="button"
                onClick={() => {
                  clearMessages();
                  setShowPasswordModal(true);
                }}
                className="w-full flex items-center justify-between py-2.5 px-2 rounded-xl hover:bg-[#F5FAF7] transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-3 text-sm font-medium text-[#141E18]">
                  <KeyRound className="w-4 h-4 text-[#6B7280]" />
                  Change Password
                </span>
                <ChevronRight className="w-4 h-4 text-[#6B7280]" />
              </button>

              <div className="border-t border-[#E5EFE8]" />

              <div className="flex items-center justify-between py-2.5 px-2 text-sm">
                <span className="inline-flex items-center gap-3 text-[#6B7280]">
                  <ShieldCheck className="w-4 h-4 text-[#149A48]" />
                  <span>Session Authentication</span>
                </span>
                <span className="text-xs font-semibold text-[#0D7C39] bg-[#E3F7EA] px-2.5 py-1 rounded-full">
                  JWT Active
                </span>
              </div>
            </div>
          </section>

          {/* Logout Button */}
          <button
            type="button"
            onClick={logout}
            className="w-full h-13 rounded-2xl bg-[#FCE8E6] hover:bg-[#F9D6D2] text-[#C53030] font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </>
      )}

      {/* Edit Profile Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={closeEditModal}
        title="Edit Account Details"
      >
        <form noValidate onSubmit={handleEditSubmit} className="space-y-4">
          {errorMessage && (
            <div role="alert" className="rounded-xl bg-[#FCE8E6] px-3.5 py-2 text-xs font-medium text-[#C53030]">
              {errorMessage}
            </div>
          )}
          <div>
            <label htmlFor="edit-name" className="block text-xs font-semibold text-[#141E18] mb-1">
              Full Name
            </label>
            <input
              id="edit-name"
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[#E5EFE8] focus:border-[#149A48] focus:outline-none text-sm"
            />
          </div>
          <div>
            <label htmlFor="edit-number" className="block text-xs font-semibold text-[#141E18] mb-1">
              Phone Number
            </label>
            <input
              id="edit-number"
              type="tel"
              value={editNumber}
              onChange={(e) => setEditNumber(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[#E5EFE8] focus:border-[#149A48] focus:outline-none text-sm"
            />
          </div>
          {userProfile && (
            <div>
              <label htmlFor="edit-email-readonly" className="block text-xs font-semibold text-[#6B7280] mb-1">
                Email Address (read-only)
              </label>
              <input
                id="edit-email-readonly"
                type="email"
                value={userProfile.email}
                disabled
                className="w-full px-3.5 py-2.5 rounded-2xl border border-[#E5EFE8] bg-[#F5FAF7] text-sm text-[#6B7280] cursor-not-allowed"
              />
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={isActionLoading}
              onClick={closeEditModal}
              className="px-4 py-2 rounded-xl text-sm font-medium text-[#6B7280] hover:bg-[#F5FAF7] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isActionLoading}
              className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#149A48] hover:bg-[#0D7C39] text-white cursor-pointer disabled:opacity-60"
            >
              {isActionLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Change Password Modal */}
      <Modal
        isOpen={showPasswordModal}
        onClose={closePasswordModal}
        title="Change Password"
      >
        <form noValidate onSubmit={handlePasswordSubmit} className="space-y-4">
          {errorMessage && (
            <div role="alert" className="rounded-xl bg-[#FCE8E6] px-3.5 py-2 text-xs font-medium text-[#C53030]">
              {errorMessage}
            </div>
          )}
          <div>
            <label htmlFor="cp-current" className="block text-xs font-semibold text-[#141E18] mb-1">
              Current Password
            </label>
            <div className="relative">
              <input
                id="cp-current"
                type={showCurrentPw ? 'text' : 'password'}
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                className="w-full pl-3.5 pr-10 py-2.5 rounded-2xl border border-[#E5EFE8] focus:border-[#149A48] focus:outline-none text-sm"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPw((v) => !v)}
                aria-label="Toggle current password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] hover:text-[#141E18] cursor-pointer"
              >
                {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label htmlFor="cp-new" className="block text-xs font-semibold text-[#141E18] mb-1">
              New Password (min 8 chars)
            </label>
            <div className="relative">
              <input
                id="cp-new"
                type={showNewPw ? 'text' : 'password'}
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                className="w-full pl-3.5 pr-10 py-2.5 rounded-2xl border border-[#E5EFE8] focus:border-[#149A48] focus:outline-none text-sm"
              />
              <button
                type="button"
                onClick={() => setShowNewPw((v) => !v)}
                aria-label="Toggle new password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] hover:text-[#141E18] cursor-pointer"
              >
                {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label htmlFor="cp-confirm" className="block text-xs font-semibold text-[#141E18] mb-1">
              Confirm New Password
            </label>
            <div className="relative">
              <input
                id="cp-confirm"
                type={showConfirmPw ? 'text' : 'password'}
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                className="w-full pl-3.5 pr-10 py-2.5 rounded-2xl border border-[#E5EFE8] focus:border-[#149A48] focus:outline-none text-sm"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPw((v) => !v)}
                aria-label="Toggle confirm password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] hover:text-[#141E18] cursor-pointer"
              >
                {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={isActionLoading}
              onClick={closePasswordModal}
              className="px-4 py-2 rounded-xl text-sm font-medium text-[#6B7280] hover:bg-[#F5FAF7] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isActionLoading}
              className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#149A48] hover:bg-[#0D7C39] text-white cursor-pointer disabled:opacity-60"
            >
              {isActionLoading ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
