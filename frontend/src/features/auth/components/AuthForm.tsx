import { useState, type ChangeEvent, type FormEvent } from 'react';

import { setJwtToken } from '../../../lib/authToken';
import { authApi } from '../services/authApi';
import type { LoginCredentials, RegisterData } from '../types';
import styles from './AuthForm.module.css';

type AuthFormProps = {
    mode: 'login' | 'register';
    onSuccess?: () => void;
};

type FormState = {
    name: string;
    email: string;
    password: string;
};

const NAME_PATTERN = /^[\p{L}]+(?: [\p{L}]+)*$/u;
const MIN_PASSWORD_LENGTH = 8;

function AuthForm({ mode, onSuccess }: AuthFormProps) {
    const isRegister = mode === 'register';
    const title = isRegister ? 'Rejestracja' : 'Logowanie';
    const submitLabel = isRegister ? 'Zarejestruj się' : 'Zaloguj się';
    const [form, setForm] = useState<FormState>({
        name: '',
        email: '',
        password: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target;

        setForm((current) => ({
            ...current,
            [name]: value,
        }));
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setMessage(null);
        setError(null);

        const validationMessage = validateAuthForm(form, isRegister);

        if (validationMessage) {
            setError(validationMessage);
            return;
        }

        setIsSubmitting(true);

        try {
            const response = isRegister
                ? await authApi.register({
                      name: form.name.trim(),
                      email: form.email.trim(),
                      password: form.password,
                  } satisfies RegisterData)
                : await authApi.login({
                      email: form.email.trim(),
                      password: form.password,
                  } satisfies LoginCredentials);

            setJwtToken(response.token);
            setMessage(isRegister ? 'Rejestracja zakończona pomyślnie.' : 'Zalogowano pomyślnie.');
            setForm({ name: '', email: '', password: '' });
            onSuccess?.();
        } catch {
            setError('Nie udało się wysłać formularza. Spróbuj ponownie.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form className={styles.form} onSubmit={handleSubmit}>
            <h1 className={styles.title}>{title}</h1>

            <label className={styles.field}>
                <span className={styles.label}>E-mail</span>
                <input
                    className={styles.input}
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="twoj@email.pl"
                    value={form.email}
                    onChange={handleChange}
                    required
                />
            </label>

            {isRegister ? (
                <label className={styles.field}>
                    <span className={styles.label}>Imię i nazwisko</span>
                    <input
                        className={styles.input}
                        type="text"
                        name="name"
                        autoComplete="name"
                        minLength={2}
                        maxLength={50}
                        placeholder="Jan Kowalski"
                        value={form.name}
                        onChange={handleChange}
                        required
                    />
                </label>
            ) : null}

            <label className={styles.field}>
                <span className={styles.label}>Hasło</span>
                <input
                    className={styles.input}
                    type="password"
                    name="password"
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    minLength={MIN_PASSWORD_LENGTH}
                    placeholder="Wpisz hasło"
                    value={form.password}
                    onChange={handleChange}
                    required
                />
            </label>

            {message ? <p className={styles.success}>{message}</p> : null}
            {error ? <p className={styles.error}>{error}</p> : null}

            <button className={styles.button} type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Wysyłanie...' : submitLabel}
            </button>
        </form>
    );
}

function validateAuthForm(form: FormState, isRegister: boolean) {
    const email = form.email.trim();
    const name = form.name.trim();

    if (!email.includes('@')) {
        return 'Adres e-mail musi zawierać znak @.';
    }

    if (isRegister && !NAME_PATTERN.test(name)) {
        return 'Imię i nazwisko może zawierać tylko litery i spacje.';
    }

    if (form.password.length < MIN_PASSWORD_LENGTH) {
        return `Hasło musi mieć minimum ${MIN_PASSWORD_LENGTH} znaków.`;
    }

    return null;
}

export default AuthForm;
