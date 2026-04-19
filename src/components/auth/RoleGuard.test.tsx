import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import RoleGuard from '@/components/auth/RoleGuard';
import { UserRole } from '@/types/auth.types';

const mockUseAuth = vi.fn();
const mockUseToast = vi.fn();

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock('@/hooks/use-toast', () => ({
  useToast: () => mockUseToast(),
}));

function renderWithRouter(element: React.ReactNode) {
  return render(
    <MemoryRouter initialEntries={['/protected']}>
      <Routes>
        <Route path="/protected" element={element} />
        <Route path="/access-denied" element={<div>Access Denied Page</div>} />
        <Route path="/custom-fallback" element={<div>Custom Fallback Page</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('RoleGuard', () => {
  const mockToast = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseToast.mockReturnValue({ toast: mockToast });
  });

  it('renders children when user has required role', () => {
    mockUseAuth.mockReturnValue({
      user: { role: UserRole.PHOTOGRAPHER },
      isInitializing: false,
    });

    renderWithRouter(
      <RoleGuard allowedRoles={[UserRole.PHOTOGRAPHER]}>
        <div>Photographer Dashboard</div>
      </RoleGuard>
    );

    expect(screen.getByText('Photographer Dashboard')).toBeInTheDocument();
  });

  it('renders children when user has one of several allowed roles', () => {
    mockUseAuth.mockReturnValue({
      user: { role: UserRole.CLIENT },
      isInitializing: false,
    });

    renderWithRouter(
      <RoleGuard allowedRoles={[UserRole.CLIENT, UserRole.PHOTOGRAPHER]}>
        <div>Shared Page</div>
      </RoleGuard>
    );

    expect(screen.getByText('Shared Page')).toBeInTheDocument();
  });

  it('redirects to /access-denied when user has wrong role', () => {
    mockUseAuth.mockReturnValue({
      user: { role: UserRole.CLIENT },
      isInitializing: false,
    });

    renderWithRouter(
      <RoleGuard allowedRoles={[UserRole.PHOTOGRAPHER]}>
        <div>Photographer Only</div>
      </RoleGuard>
    );

    expect(screen.queryByText('Photographer Only')).not.toBeInTheDocument();
    expect(screen.getByText('Access Denied Page')).toBeInTheDocument();
  });

  it('redirects to custom fallbackPath when provided', () => {
    mockUseAuth.mockReturnValue({
      user: { role: UserRole.CLIENT },
      isInitializing: false,
    });

    renderWithRouter(
      <RoleGuard allowedRoles={[UserRole.PHOTOGRAPHER]} fallbackPath="/custom-fallback">
        <div>Photographer Only</div>
      </RoleGuard>
    );

    expect(screen.queryByText('Photographer Only')).not.toBeInTheDocument();
    expect(screen.getByText('Custom Fallback Page')).toBeInTheDocument();
  });

  it('renders nothing while auth is initializing', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      isInitializing: true,
    });

    const { container } = renderWithRouter(
      <RoleGuard allowedRoles={[UserRole.PHOTOGRAPHER]}>
        <div>Photographer Only</div>
      </RoleGuard>
    );

    expect(screen.queryByText('Photographer Only')).not.toBeInTheDocument();
    expect(screen.queryByText('Access Denied Page')).not.toBeInTheDocument();
    expect(container.firstChild).toBeNull();
  });

  it('redirects when user is null (unauthenticated)', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      isInitializing: false,
    });

    renderWithRouter(
      <RoleGuard allowedRoles={[UserRole.PHOTOGRAPHER]}>
        <div>Photographer Only</div>
      </RoleGuard>
    );

    expect(screen.queryByText('Photographer Only')).not.toBeInTheDocument();
    expect(screen.getByText('Access Denied Page')).toBeInTheDocument();
  });
});
