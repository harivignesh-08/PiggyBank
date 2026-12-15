import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';

function mockResponse(body: unknown, status = 200, isJson = true): Response {
  const payload = isJson ? JSON.stringify(body) : String(body);
  return new Response(payload, {
    status,
    headers: {
      'Content-Type': isJson ? 'application/json' : 'text/plain',
    },
  });
}

describe('PiggyBank Login & Profile Frontend', () => {
  it('signs in directly to the profile section and handles invalid password without session-expired false positive', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/api/auth/login')) {
        return mockResponse({ message: 'Invalid password' }, 401, true);
      }
      return mockResponse({ message: 'Not mocked' }, 500, true);
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    expect(screen.getByRole('heading', { name: 'Sign In to PiggyBank' })).toBeInTheDocument();
    expect(screen.queryByText('Goals')).not.toBeInTheDocument();
    expect(screen.queryByText('Transactions')).not.toBeInTheDocument();
    expect(screen.queryByText(/Vite Proxy/i)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Email Address'), {
      target: { value: 'hari@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'wrongpass' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid password');

    // Return valid token and profile
    fetchMock.mockImplementation(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/api/auth/login')) {
        return mockResponse('jwt-token-123', 200, false);
      }
      if (url.endsWith('/api/user/me')) {
        return mockResponse({
          id: 1,
          name: 'Hari Vignesh',
          email: 'hari@example.com',
          number: '+91 98765 43210',
          createdAt: '2026-12-01T00:00:00.000Z',
          active: true,
        });
      }
      return mockResponse({}, 404, true);
    });

    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(await screen.findByText('Account Active')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Profile' })).toBeInTheDocument();
    expect(screen.getAllByText('Hari Vignesh').length).toBeGreaterThan(0);
    expect(screen.getByText('#1')).toBeInTheDocument();
    expect(screen.queryByText('Total Savings')).not.toBeInTheDocument();
  });

  it('supports forgot password token extraction and reset password flow', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/api/auth/forgot-password')) {
        return mockResponse('Password reset token: reset-uuid-999', 200, false);
      }
      if (url.endsWith('/api/auth/reset-password')) {
        const parsed = JSON.parse(String(init?.body)) as { token: string; newPassword: string };
        expect(parsed).toEqual({ token: 'reset-uuid-999', newPassword: 'newpassword123' });
        return mockResponse('Password reset successfully', 200, false);
      }
      return mockResponse({}, 404, true);
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Forgot Password?' }));

    fireEvent.change(screen.getByLabelText('Registered Email'), {
      target: { value: 'hari@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Request Reset Token' }));

    const tokenInput = await screen.findByLabelText('Reset Token');
    await waitFor(() => expect(tokenInput).toHaveValue('reset-uuid-999'));

    fireEvent.change(screen.getByLabelText('New Password (min 8 chars)'), {
      target: { value: 'newpassword123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Reset Password' }));

    expect(await screen.findByText('Password reset successfully')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Sign In to PiggyBank' })).toBeInTheDocument();
  });

  it('loads profile from stored token, updates account details, and logs out cleanly', async () => {
    localStorage.setItem('piggybank_auth_token', 'existing-jwt-token');

    let currentProfile = {
      id: 7,
      name: 'Hari Vignesh',
      email: 'hari@example.com',
      number: '+91 98765 43210',
      createdAt: '2026-12-01T00:00:00.000Z',
      active: true,
    };

    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? 'GET';
      if (url.endsWith('/api/user/me') && method === 'GET') {
        return mockResponse(currentProfile);
      }
      if (url.endsWith('/api/user/me') && method === 'PUT') {
        const body = JSON.parse(String(init?.body)) as { name: string; number: string };
        currentProfile = { ...currentProfile, name: body.name, number: body.number };
        return mockResponse(currentProfile);
      }
      return mockResponse({}, 404, true);
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    expect(await screen.findByText('Account Active')).toBeInTheDocument();
    expect(screen.queryByText('Notification Preferences')).not.toBeInTheDocument();
    expect(screen.queryByText('Reset Savings Demo Data')).not.toBeInTheDocument();
    expect(screen.queryByText('Account & Connection')).not.toBeInTheDocument();
    expect(screen.queryByText('Refresh Profile Details')).not.toBeInTheDocument();
    expect(screen.queryByText('Backend Server')).not.toBeInTheDocument();
    expect(screen.queryByText('About PiggyBank')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    const editDialog = screen.getByRole('dialog');
    expect(within(editDialog).getByLabelText('Email Address (read-only)')).toBeDisabled();
    fireEvent.change(within(editDialog).getByLabelText('Full Name'), {
      target: { value: 'Hari Vignesh K' },
    });
    fireEvent.click(within(editDialog).getByRole('button', { name: 'Save Changes' }));

    expect(await screen.findByText('Profile updated successfully')).toBeInTheDocument();
    expect(screen.getAllByText('Hari Vignesh K').length).toBeGreaterThan(0);

    const logoutButtons = screen.getAllByRole('button', { name: 'Logout' });
    fireEvent.click(logoutButtons[logoutButtons.length - 1]);
    expect(screen.getByRole('heading', { name: 'Sign In to PiggyBank' })).toBeInTheDocument();
    expect(localStorage.getItem('piggybank_auth_token')).toBeNull();
  });

  it('registers a new account, auto-logs into profile, and changes password', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/api/auth/register')) {
        return mockResponse({
          id: 9,
          name: 'Asha Rao',
          email: 'asha@example.com',
          number: '9988776655',
          created_at: '2026-12-10T00:00:00.000Z',
          active: true,
        }, 201);
      }
      if (url.endsWith('/api/auth/login')) {
        return mockResponse('new-user-jwt', 200, false);
      }
      if (url.endsWith('/api/user/me')) {
        return mockResponse({
          id: 9,
          name: 'Asha Rao',
          email: 'asha@example.com',
          number: '9988776655',
          createdAt: '2026-12-10T00:00:00.000Z',
          active: true,
        });
      }
      if (url.endsWith('/api/user/me/password') && init?.method === 'PATCH') {
        return mockResponse('Password changed successfully', 200, false);
      }
      return mockResponse({}, 404, true);
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Create Account' }));

    fireEvent.change(screen.getByLabelText('Full Name'), { target: { value: 'Asha Rao' } });
    fireEvent.change(screen.getByLabelText('Email Address'), { target: { value: 'asha@example.com' } });
    fireEvent.change(screen.getByLabelText('Phone Number'), { target: { value: '9988776655' } });
    fireEvent.change(screen.getByLabelText('Password (min 8 chars)'), { target: { value: 'securepass1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(await screen.findByText('Account Active')).toBeInTheDocument();
    expect(screen.getAllByText('Asha Rao').length).toBeGreaterThan(0);

    // Change Password
    fireEvent.click(await screen.findByRole('button', { name: 'Change Password' }));
    const pwDialog = screen.getByRole('dialog');
    fireEvent.change(within(pwDialog).getByLabelText('Current Password'), { target: { value: 'securepass1' } });
    fireEvent.change(within(pwDialog).getByLabelText('New Password (min 8 chars)'), { target: { value: 'newerpass2' } });
    fireEvent.change(within(pwDialog).getByLabelText('Confirm New Password'), { target: { value: 'newerpass2' } });
    fireEvent.click(within(pwDialog).getByRole('button', { name: 'Update Password' }));

    expect(await screen.findByText('Password changed successfully')).toBeInTheDocument();
  });

  it('redirects back to login when stored JWT is rejected with 401', async () => {
    localStorage.setItem('piggybank_auth_token', 'expired-jwt');
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/api/user/me')) {
        return mockResponse({ message: 'Unauthorized: please log in' }, 401, true);
      }
      return mockResponse({}, 404, true);
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Sign In to PiggyBank' })).toBeInTheDocument();
    expect(await screen.findByRole('alert')).toHaveTextContent('Unauthorized: please log in');
    expect(localStorage.getItem('piggybank_auth_token')).toBeNull();
  });
});
