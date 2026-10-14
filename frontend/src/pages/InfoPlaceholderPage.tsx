import { Link, useParams } from 'react-router-dom';

import Footer from '../components/Footer';
import Header from '../components/Header';
import styles from './InfoPlaceholderPage.module.css';

const pages: Record<string, string> = {
    about: 'O nas',
    careers: 'Kariera',
    contact: 'Kontakt',
    terms: 'Regulamin',
    privacy: 'Polityka prywatności',
    help: 'Centrum pomocy',
    report: 'Zgłoś problem',
};

export default function InfoPlaceholderPage() {
    const { slug } = useParams();
    const title = slug ? pages[slug] : undefined;

    if (!title) {
        return (
            <div className="page-shell">
                <Header variant="app" />
                <main className={styles.content}>
                    <h1>Nie znaleziono strony</h1>
                    <Link className={styles.backLink} to="/">
                        Wróć do odkrywania
                    </Link>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="page-shell">
            <Header variant="app" />
            <main className={styles.content}>
                <p className={styles.eyebrow}>RentCloud</p>
                <h1>{title}</h1>
                <p className={styles.message}>Ta strona jest w przygotowaniu.</p>
                <Link className={styles.backLink} to="/">
                    Wróć do odkrywania
                </Link>
            </main>
            <Footer />
        </div>
    );
}
