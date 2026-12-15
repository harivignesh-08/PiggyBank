import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  clearToken,
  getStoredToken,
  piggyBankApi,
  UnauthorizedError,
} from '../api/piggyBankApi';
import type { AuthMode, UserProfile } from '../types';

interface PiggyBankContextValue {
  isAuthenticated: boolean;
  authMode: AuthMode;
  userProfile: UserProfile | null;
  isLoading: boolean;
  isActionLoading: boolean;
  errorMessage: string | null;
  infoMessage: string | null;
  resetTokenHint: string | null;

  setAuthMode: (mode: AuthMode) => void;
  clearMessages: () => void;

  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, number: string, password: string) => Promise<boolean>;
  requestPasswordReset: (email: string) => Promise<void>;
  confirmPasswordReset: (token: string, newPassword: string) => Promise<boolean>;
  loadProfile: () => Promise<void>;
  updateProfile: (name: string, number: string) => Promise<boolean>;
  changePassword: (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string
  ) => Promise<boolean>;
  logout: () => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PiggyBankContext = createContext<PiggyBankContextValue | null>(null);

export const PiggyBankProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => Boolean(getStoredToken()));
  const [authMode, setAuthModeState] = useState<AuthMode>('login');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isActionLoading, setIsActionLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [resetTokenHint, setResetTokenHint] = useState<string | null>(null);

  const hasAttemptedInitialLoadRef = useRef(false);

  const handleUnauthorized = useCallback((err: UnauthorizedError) => {
    clearToken();
    hasAttemptedInitialLoadRef.current = false;
    setIsAuthenticated(false);
    setUserProfile(null);
    setAuthModeState('login');
    setInfoMessage(null);
    setErrorMessage(err.message || 'Session expired. Please sign in again.');
  }, []);

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const profile = await piggyBankApi.getProfile();
      setUserProfile(profile);
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        handleUnauthorized(err);
      } else {
        setErrorMessage(err instanceof Error ? err.message : 'Failed to load profile');
      }
    } finally {
      setIsLoading(false);
    }
  }, [handleUnauthorized]);

  useEffect(() => {
    if (isAuthenticated && !userProfile && !hasAttemptedInitialLoadRef.current) {
      hasAttemptedInitialLoadRef.current = true;
      void loadProfile();
    }
  }, [isAuthenticated, userProfile, loadProfile]);

  const setAuthMode = useCallback((mode: AuthMode) => {
    setAuthModeState(mode);
    setErrorMessage(null);
    setInfoMessage(null);
    setResetTokenHint(null);
  }, []);

  const clearMessages = useCallback(() => {
    setErrorMessage(null);
    setInfoMessage(null);
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      const trimmedEmail = email.trim();
      if (!trimmedEmail || !password) {
        setErrorMessage('Please enter both email and password');
        return false;
      }
      if (!EMAIL_PATTERN.test(trimmedEmail)) {
        setErrorMessage('Please enter a valid email address');
        return false;
      }
      setIsLoading(true);
      setErrorMessage(null);
      setInfoMessage(null);
      try {
        await piggyBankApi.login({ email: trimmedEmail, password });
        hasAttemptedInitialLoadRef.current = true;
        setIsAuthenticated(true);
        await loadProfile();
        return true;
      } catch (err) {
        setIsLoading(false);
        setErrorMessage(err instanceof Error ? err.message : 'Login failed');
        return false;
      }
    },
    [loadProfile]
  );

  const register = useCallback(
    async (name: string, email: string, number: string, password: string): Promise<boolean> => {
      const trimmedName = name.trim();
      const trimmedEmail = email.trim();
      const trimmedNumber = number.trim();

      if (!trimmedName || !trimmedEmail || !trimmedNumber || !password) {
        setErrorMessage('All fields are required');
        return false;
      }
      if (!EMAIL_PATTERN.test(trimmedEmail)) {
        setErrorMessage('Please enter a valid email address');
        return false;
      }
      if (password.length < 8) {
        setErrorMessage('Password must contain at least 8 characters');
        return false;
      }
      setIsLoading(true);
      setErrorMessage(null);
      setInfoMessage(null);
      try {
        const createdUser = await piggyBankApi.register({
          name: trimmedName,
          email: trimmedEmail,
          number: trimmedNumber,
          password,
        });
        try {
          await piggyBankApi.login({ email: trimmedEmail, password });
          hasAttemptedInitialLoadRef.current = true;
          setUserProfile(createdUser);
          setIsAuthenticated(true);
          await loadProfile();
          return true;
        } catch {
          setIsLoading(false);
          setAuthModeState('login');
          setInfoMessage('Account created! Please sign in.');
          return true;
        }
      } catch (err) {
        setIsLoading(false);
        setErrorMessage(err instanceof Error ? err.message : 'Registration failed');
        return false;
      }
    },
    [loadProfile]
  );

  const requestPasswordReset = useCallback(async (email: string) => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage('Please enter your email address');
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address');
      return;
    }
    setIsLoading(true);
    setErrorMessage(null);
    setInfoMessage(null);
    try {
      const msg = await piggyBankApi.forgotPassword({ email: trimmedEmail });
      const marker = 'Password reset token:';
      const idx = msg.indexOf(marker);
      const extracted = idx >= 0 ? msg.slice(idx + marker.length).trim() : '';
      setResetTokenHint(extracted || null);
      setInfoMessage(
        extracted
          ? 'Reset token generated. Enter your new password below.'
          : msg || 'Reset token sent.'
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not request password reset');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const confirmPasswordReset = useCallback(
    async (token: string, newPassword: string): Promise<boolean> => {
      if (!token.trim()) {
        setErrorMessage('Reset token is required');
        return false;
      }
      if (newPassword.length < 8) {
        setErrorMessage('New password must contain at least 8 characters');
        return false;
      }
      setIsLoading(true);
      setErrorMessage(null);
      setInfoMessage(null);
      try {
        const msg = await piggyBankApi.resetPassword({ token, newPassword });
        setAuthModeState('login');
        setResetTokenHint(null);
        setInfoMessage(msg);
        return true;
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Password reset failed');
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const updateProfile = useCallback(
    async (name: string, number: string): Promise<boolean> => {
      if (!name.trim() || !number.trim()) {
        setErrorMessage('Name and phone number are required');
        return false;
      }
      setIsActionLoading(true);
      setErrorMessage(null);
      setInfoMessage(null);
      try {
        const updated = await piggyBankApi.updateProfile({ name, number });
        setUserProfile(updated);
        setInfoMessage('Profile updated successfully');
        return true;
      } catch (err) {
        if (err instanceof UnauthorizedError) {
          handleUnauthorized(err);
        } else {
          setErrorMessage(err instanceof Error ? err.message : 'Profile update failed');
        }
        return false;
      } finally {
        setIsActionLoading(false);
      }
    },
    [handleUnauthorized]
  );

  const changePassword = useCallback(
    async (
      currentPassword: string,
      newPassword: string,
      confirmPassword: string
    ): Promise<boolean> => {
      if (!currentPassword || !newPassword || !confirmPassword) {
        setErrorMessage('Please fill in all password fields');
        return false;
      }
      if (newPassword.length < 8) {
        setErrorMessage('Password must contain at least 8 characters');
        return false;
      }
      if (newPassword !== confirmPassword) {
        setErrorMessage('New password and confirm password do not match');
        return false;
      }
      setIsActionLoading(true);
      setErrorMessage(null);
      setInfoMessage(null);
      try {
        const msg = await piggyBankApi.changePassword({
          currentPassword,
          newPassword,
          confirmPassword,
        });
        setInfoMessage(msg);
        return true;
      } catch (err) {
        if (err instanceof UnauthorizedError) {
          handleUnauthorized(err);
        } else {
          setErrorMessage(err instanceof Error ? err.message : 'Password change failed');
        }
        return false;
      } finally {
        setIsActionLoading(false);
      }
    },
    [handleUnauthorized]
  );

  const logout = useCallback(() => {
    clearToken();
    hasAttemptedInitialLoadRef.current = false;
    setIsAuthenticated(false);
    setAuthModeState('login');
    setUserProfile(null);
    setErrorMessage(null);
    setInfoMessage('Logged out successfully');
  }, []);

  const value: PiggyBankContextValue = {
    isAuthenticated,
    authMode,
    userProfile,
    isLoading,
    isActionLoading,
    errorMessage,
    infoMessage,
    resetTokenHint,
    setAuthMode,
    clearMessages,
    login,
    register,
    requestPasswordReset,
    confirmPasswordReset,
    loadProfile,
    updateProfile,
    changePassword,
    logout,
  };

  return <PiggyBankContext.Provider value={value}>{children}</PiggyBankContext.Provider>;
};

export function usePiggyBank(): PiggyBankContextValue {
  const ctx = useContext(PiggyBankContext);
  if (!ctx) {
    throw new Error('usePiggyBank must be used inside PiggyBankProvider');
  }
  return ctx;
}
