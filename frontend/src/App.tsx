import { lazy, Suspense, useEffect, useState, type ReactElement } from 'react';
import { createBrowserRouter, Navigate, RouterProvider, useLocation } from 'react-router-dom';
import { userApi } from './features/user/services/userApi';
import { getJwtToken } from './lib/authToken';

const AdminPanelPage = lazy(() => import('./pages/AdminPanelPage'));
const Home = lazy(() => import('./pages/Home'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const CreatePropertyPage = lazy(() => import('./pages/CreatePropertyPage'));
const EditPropertyPage = lazy(() => import('./pages/EditPropertyPage'));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage'));
const HostPanelPage = lazy(() => import('./pages/HostPanelPage'));
const InfoPlaceholderPage = lazy(() => import('./pages/InfoPlaceholderPage'));
const MessagesPage = lazy(() => import('./pages/MessagesPage'));
const PropertyDetailsPage = lazy(() => import('./pages/PropertyDetailsPage'));
const ReservationsPage = lazy(() => import('./pages/ReservationsPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

const router = createBrowserRouter([
  {
    path: '/',
    element: <Home />,
  },
  {
    path: '/login',
    element: <AuthPage mode="login" />,
  },
  {
    path: '/register',
    element: <AuthPage mode="register" />,
  },
  {
    path: '/favorites',
    element: <FavoritesPage />,
  },
  {
    path: '/reservations',
    element: <ReservationsPage />,
  },
  {
    path: '/messages',
    element: <MessagesPage />,
  },
  {
    path: '/messages/property/:propertyId/chat/:withUserId',
    element: <MessagesPage />,
  },
  {
    path: '/properties/:propertyId',
    element: <PropertyDetailsPage />,
  },
  {
    path: '/settings',
    element: <SettingsPage />,
  },
  {
    path: '/pages/:slug',
    element: <InfoPlaceholderPage />,
  },
  {
    path: '/host',
    element: (
      <RoleRoute allowedRole="HOST">
        <HostPanelPage />
      </RoleRoute>
    ),
  },
  {
    path: '/host/properties/new',
    element: (
      <RoleRoute allowedRole="HOST">
        <CreatePropertyPage />
      </RoleRoute>
    ),
  },
  {
    path: '/host/properties/:propertyId/edit',
    element: (
      <RoleRoute allowedRole="HOST">
        <EditPropertyPage />
      </RoleRoute>
    ),
  },
  {
    path: '/admin',
    element: (
      <RoleRoute allowedRole="ADMIN">
        <AdminPanelPage />
      </RoleRoute>
    ),
  },
  {
    path: '*',
    element: <div style={{ padding: '2rem', textAlign: 'center' }}><h2>404: Strona nie istnieje</h2></div>,
  },
]);

export default function App() {
  return (
    <Suspense fallback={<div style={{ padding: '2rem', textAlign: 'center' }}>Ładowanie strony...</div>}>
      <RouterProvider router={router} />
    </Suspense>
  );
}

type RoleRouteProps = {
  allowedRole: string;
  children: ReactElement;
};

function RoleRoute({ allowedRole, children }: RoleRouteProps) {
  const location = useLocation();
  const [role, setRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadCurrentUser() {
      try {
        const user = await userApi.getCurrentUser();

        if (isMounted) {
          setRole(user.role);
        }
      } catch {
        if (isMounted) {
          setRole(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (!getJwtToken()) {
      setIsLoading(false);
      return;
    }

    void loadCurrentUser();

    return () => {
      isMounted = false;
    };
  }, []);

  if (!getJwtToken()) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (isLoading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Ladowanie...</div>;
  }

  if (role !== allowedRole) {
    return <Navigate to="/" replace />;
  }

  return children;
}
