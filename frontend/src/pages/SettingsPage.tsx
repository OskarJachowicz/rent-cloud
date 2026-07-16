import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import Footer from '../components/Footer';
import Header from '../components/Header';
import { userApi } from '../features/user/services/userApi';
import { getJwtToken } from '../lib/authToken';
import styles from './SettingsPage.module.css';

type ProfileForm = {
    name: string;
};

type PasswordForm = {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
};

type EmailForm = {
    newEmail: string;
    oldPassword: string;
};

const NAME_PATTERN = /^[\p{L}]+(?: [\p{L}]+)*$/u;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

export default function SettingsPage() {
    const location = useLocation();
    const isAuthenticated = Boolean(getJwtToken());
    const [profileForm, setProfileForm] = useState<ProfileForm>({ name: '' });
    const [passwordForm, setPasswordForm] = useState<PasswordForm>({
        oldPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [emailForm, setEmailForm] = useState<EmailForm>({
        newEmail: '',
        oldPassword: '',
    });
    const [isLoadingProfile, setIsLoadingProfile] = useState(true);
    const [isSavingProfile, setIsSavingProfile] = useState(false);
    const [isChangingEmail, setIsChangingEmail] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [profileMessage, setProfileMessage] = useState<string | null>(null);
    const [profileError, setProfileError] = useState<string | null>(null);
    const [emailMessage, setEmailMessage] = useState<string | null>(null);
    const [emailError, setEmailError] = useState<string | null>(null);
    const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
    const [passwordError, setPasswordError] = useState<string | null>(null);

    useEffect(() => {
        if (!isAuthenticated) {
            return undefined;
        }

        let isMounted = true;

        async function loadProfile() {
            try {
                setIsLoadingProfile(true);
                setProfileError(null);
                const user = await userApi.getCurrentUser();

                if (isMounted) {
                    setProfileForm({ name: user.name });
                    setEmailForm({ newEmail: user.email, oldPassword: '' });
                }
            } catch {
                if (isMounted) {
                    setProfileError('Nie udało się pobrać danych profilu.');
                }
            } finally {
                if (isMounted) {
                    setIsLoadingProfile(false);
                }
            }
        }

        void loadProfile();

        return () => {
            isMounted = false;
        };
    }, [isAuthenticated]);

    if (!isAuthenticated) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    function handleProfileChange(event: ChangeEvent<HTMLInputElement>) {
        setProfileMessage(null);
        setProfileError(null);
        setProfileForm({ name: event.target.value });
    }

    function handlePasswordChange(event: ChangeEvent<HTMLInputElement>) {
        const { name, value } = event.target;

        setPasswordMessage(null);
        setPasswordError(null);
        setPasswordForm((currentForm) => ({
            ...currentForm,
            [name]: value,
        }));
    }

    function handleEmailChange(event: ChangeEvent<HTMLInputElement>) {
        const { name, value } = event.target;

        setEmailMessage(null);
        setEmailError(null);
        setEmailForm((currentForm) => ({
            ...currentForm,
            [name]: value,
        }));
    }

    async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const name = profileForm.name.trim();

        if (name.length < 2 || name.length > 50) {
            setProfileError('Imię i nazwisko musi mieć od 2 do 50 znaków.');
            return;
        }

        if (!NAME_PATTERN.test(name)) {
            setProfileError('Imię i nazwisko może zawierać tylko litery i spacje.');
            return;
        }

        try {
            setIsSavingProfile(true);
            setProfileError(null);
            const updatedUser = await userApi.updateProfile({ name });
            setProfileForm({ name: updatedUser.name });
            setProfileMessage('Dane profilu zostały zapisane.');
        } catch {
            setProfileError('Nie udało się zapisać danych profilu.');
        } finally {
            setIsSavingProfile(false);
        }
    }

    async function handleEmailSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const newEmail = emailForm.newEmail.trim();

        if (!EMAIL_PATTERN.test(newEmail)) {
            setEmailError('Podaj poprawny adres email.');
            return;
        }

        if (!emailForm.oldPassword.trim()) {
            setEmailError('Obecne haslo jest wymagane.');
            return;
        }

        if (emailForm.oldPassword.length < MIN_PASSWORD_LENGTH) {
            setEmailError(`Obecne haslo musi miec minimum ${MIN_PASSWORD_LENGTH} znakow.`);
            return;
        }

        try {
            setIsChangingEmail(true);
            setEmailError(null);
            const updatedUser = await userApi.changeEmail({
                newEmail,
                oldPassword: emailForm.oldPassword,
            });
            setEmailForm({ newEmail: updatedUser.email, oldPassword: '' });
            setEmailMessage('Adres email zostal zmieniony. Przy kolejnym logowaniu uzyj nowego adresu.');
        } catch {
            setEmailError('Nie udalo sie zmienic adresu email. Sprawdz obecne haslo i sproboj ponownie.');
        } finally {
            setIsChangingEmail(false);
        }
    }

    async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!passwordForm.oldPassword.trim()) {
            setPasswordError('Obecne hasło jest wymagane.');
            return;
        }

        if (passwordForm.oldPassword.length < MIN_PASSWORD_LENGTH) {
            setPasswordError(`Obecne hasło musi mieć minimum ${MIN_PASSWORD_LENGTH} znaków.`);
            return;
        }

        if (passwordForm.newPassword.length < MIN_PASSWORD_LENGTH) {
            setPasswordError(`Nowe hasło musi mieć minimum ${MIN_PASSWORD_LENGTH} znaków.`);
            return;
        }

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setPasswordError('Powtórzone hasło musi być takie samo jak nowe hasło.');
            return;
        }

        try {
            setIsChangingPassword(true);
            setPasswordError(null);
            await userApi.changePassword({
                oldPassword: passwordForm.oldPassword,
                newPassword: passwordForm.newPassword,
            });
            setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
            setPasswordMessage('Hasło zostało zmienione.');
        } catch {
            setPasswordError('Nie udało się zmienić hasła. Sprawdź obecne hasło i spróbuj ponownie.');
        } finally {
            setIsChangingPassword(false);
        }
    }

    return (
        <div className="page-shell">
            <Header variant="app" />
            <main className={styles.settings} aria-labelledby="settings-title">
                <div className={styles.headerBlock}>
                    <span className={styles.eyebrow}>Konto</span>
                    <h1 id="settings-title">Ustawienia</h1>
                </div>

                <div className={styles.sections}>
                    <section className={styles.section} aria-labelledby="data-title">
                        <h2 id="data-title">Dane</h2>
                        <div className={styles.subsections}>
                            <section className={styles.subsection} aria-labelledby="profile-title">
                                <h2 id="profile-title">Zmiana imienia i nazwiska</h2>
                                <form className={styles.form} onSubmit={handleProfileSubmit}>
                                    <label className={styles.field}>
                                        <span>Imię i nazwisko</span>
                                        <input
                                            type="text"
                                            name="name"
                                            autoComplete="name"
                                            minLength={2}
                                            maxLength={50}
                                            value={profileForm.name}
                                            onChange={handleProfileChange}
                                            disabled={isLoadingProfile || isSavingProfile}
                                            required
                                        />
                                    </label>

                                    {profileMessage ? <p className={styles.success}>{profileMessage}</p> : null}
                                    {profileError ? <p className={styles.error}>{profileError}</p> : null}

                                    <button type="submit" disabled={isLoadingProfile || isSavingProfile}>
                                        {isSavingProfile ? 'Zapisywanie...' : 'Zapisz dane'}
                                    </button>
                                </form>
                            </section>

                            <section className={styles.subsection} aria-labelledby="email-title">
                                <h2 id="email-title">Zmiana adresu email</h2>
                                <form className={styles.form} onSubmit={handleEmailSubmit}>
                                    <label className={styles.field}>
                                        <span>Obecne hasło</span>
                                        <input
                                            type="password"
                                            name="oldPassword"
                                            autoComplete="current-password"
                                            minLength={MIN_PASSWORD_LENGTH}
                                            value={emailForm.oldPassword}
                                            onChange={handleEmailChange}
                                            disabled={isChangingEmail}
                                            required
                                        />
                                    </label>

                                    <label className={styles.field}>
                                        <span>Nowy adres email</span>
                                        <input
                                            type="email"
                                            name="newEmail"
                                            autoComplete="email"
                                            value={emailForm.newEmail}
                                            onChange={handleEmailChange}
                                            disabled={isLoadingProfile || isChangingEmail}
                                            required
                                        />
                                    </label>

                                    {emailMessage ? <p className={styles.success}>{emailMessage}</p> : null}
                                    {emailError ? <p className={styles.error}>{emailError}</p> : null}

                                    <button type="submit" disabled={isLoadingProfile || isChangingEmail}>
                                        {isChangingEmail ? 'Zmienianie...' : 'Zmień email'}
                                    </button>
                                </form>
                            </section>

                        </div>
                    </section>

                    <section className={styles.section} aria-labelledby="password-section-title">
                        <h2 id="password-section-title">Hasło</h2>
                        <div className={styles.subsections}>
                            <section className={styles.subsection} aria-labelledby="password-title">
                                <h2 id="password-title">Zmiana hasła</h2>
                                <form className={styles.form} onSubmit={handlePasswordSubmit}>
                                    <label className={styles.field}>
                                        <span>Obecne hasło</span>
                                        <input
                                            type="password"
                                            name="oldPassword"
                                            autoComplete="current-password"
                                            minLength={MIN_PASSWORD_LENGTH}
                                            value={passwordForm.oldPassword}
                                            onChange={handlePasswordChange}
                                            disabled={isChangingPassword}
                                            required
                                        />
                                    </label>

                                    <label className={styles.field}>
                                        <span>Nowe hasło</span>
                                        <input
                                            type="password"
                                            name="newPassword"
                                            autoComplete="new-password"
                                            minLength={MIN_PASSWORD_LENGTH}
                                            value={passwordForm.newPassword}
                                            onChange={handlePasswordChange}
                                            disabled={isChangingPassword}
                                            required
                                        />
                                    </label>

                                    <label className={styles.field}>
                                        <span>Powtórz nowe hasło</span>
                                        <input
                                            type="password"
                                            name="confirmPassword"
                                            autoComplete="new-password"
                                            minLength={MIN_PASSWORD_LENGTH}
                                            value={passwordForm.confirmPassword}
                                            onChange={handlePasswordChange}
                                            disabled={isChangingPassword}
                                            required
                                        />
                                    </label>

                                    {passwordMessage ? <p className={styles.success}>{passwordMessage}</p> : null}
                                    {passwordError ? <p className={styles.error}>{passwordError}</p> : null}

                                    <button type="submit" disabled={isChangingPassword}>
                                        {isChangingPassword ? 'Zmienianie...' : 'Zmień hasło'}
                                    </button>
                                </form>
                            </section>
                        </div>
                    </section>
                </div>
            </main>
            <Footer />
        </div>
    );
}
