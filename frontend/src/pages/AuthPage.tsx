import { Navigate, useNavigate } from 'react-router-dom';

import Header from '../components/Header';
import Footer from '../components/Footer';
import AuthForm from '../features/auth/components/AuthForm';
import { getJwtToken } from '../lib/authToken';

type AuthPageProps = {
    mode: 'login' | 'register';
};

export default function AuthPage({ mode }: AuthPageProps) {
    const navigate = useNavigate();

    if (getJwtToken()) {
        return <Navigate to="/" replace />;
    }

    return (
        <div style={{ display: 'flex', minHeight: '100vh', flexDirection: 'column' }}>
            <Header mode={mode} />

            <main
                style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '3rem 1rem',
                }}
            >
                <AuthForm mode={mode} onSuccess={() => navigate('/')} />
            </main>

            <Footer />
        </div>
    );
}
