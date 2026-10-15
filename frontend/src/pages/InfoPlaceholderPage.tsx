import { Link, useParams } from 'react-router-dom';

import Footer from '../components/Footer';
import Header from '../components/Header';
import styles from './InfoPlaceholderPage.module.css';

type InfoPageContent = {
    title: string;
    intro?: string;
    sections?: {
        heading: string;
        body: string;
        links?: { label: string; to: string }[];
    }[];
};

const pages: Record<string, InfoPageContent> = {
    about: {
        title: 'O nas',
        intro: 'RentCloud łączy oferty nieruchomości na wynajem z narzędziami, które pomagają gościom i gospodarzom ustalić szczegóły pobytu.',
        sections: [
            {
                heading: 'Znajdź miejsce dla siebie',
                body: 'Przeglądaj oferty według miasta, terminu i liczby gości. Zdjęcia, oceny i opis pomagają porównać dostępne miejsca przed rezerwacją.',
            },
            {
                heading: 'Ustal szczegóły pobytu',
                body: 'Wybierz termin i liczbę gości, wyślij prośbę o rezerwację i skontaktuj się z gospodarzem przez wiadomości. Zapisuj interesujące oferty na liście ulubionych.',
            },
            {
                heading: 'Zarządzaj ofertami',
                body: 'Gospodarze mogą publikować i aktualizować oferty, dodawać zdjęcia, przeglądać kalendarz oraz odpowiadać na prośby o rezerwację.',
            },
        ],
    },
    careers: {
        title: 'Kariera',
        intro: 'Rozwijamy RentCloud — narzędzie do wyszukiwania ofert, obsługi rezerwacji i komunikacji między gośćmi a gospodarzami.',
        sections: [
            {
                heading: 'Aktualne oferty',
                body: 'Obecnie nie publikujemy ogłoszeń o pracę. Jeśli pojawią się otwarte stanowiska, opiszemy tutaj zakres obowiązków, wymagania i sposób aplikacji.',
            },
            {
                heading: 'Co rozwijamy',
                body: 'Pracujemy nad wyszukiwaniem nieruchomości, wygodnym procesem rezerwacji oraz narzędziami dla gospodarzy. To obszary, w których będą pojawiać się przyszłe role.',
            },
        ],
    },
    contact: {
        title: 'Kontakt',
        intro: 'Wybierz kanał odpowiedni do sprawy. Pytania dotyczące konkretnej oferty najlepiej kierować bezpośrednio do jej gospodarza.',
        sections: [
            {
                heading: 'Oferta i rezerwacja',
                body: 'Skorzystaj z wiadomości, aby porozmawiać z gospodarzem o szczegółach pobytu lub istniejącej rezerwacji.',
                links: [{ label: 'Przejdź do wiadomości', to: '/messages' }],
            },
            {
                heading: 'Problem z aplikacją',
                body: 'Opisz, co się stało, na jakiej stronie i jakie kroki poprzedziły problem. Nie umieszczaj w zgłoszeniu hasła ani danych płatniczych.',
                links: [{ label: 'Jak zgłosić problem', to: '/pages/report' }],
            },
            {
                heading: 'Kontakt z operatorem',
                body: 'Publiczny adres e-mail i telefon operatora nie są jeszcze skonfigurowane. Uzupełnimy tę sekcję po potwierdzeniu danych kontaktowych.',
            },
        ],
    },
    terms: { title: 'Regulamin' },
    privacy: { title: 'Polityka prywatności' },
    help: { title: 'Centrum pomocy' },
    report: { title: 'Zgłoś problem' },
};

export default function InfoPlaceholderPage() {
    const { slug } = useParams();
    const page = slug ? pages[slug] : undefined;

    if (!page) {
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
                <h1>{page.title}</h1>
                {page.intro ? <p className={styles.intro}>{page.intro}</p> : null}
                {page.sections ? (
                    <div className={styles.sections}>
                        {page.sections.map((section) => (
                            <section className={styles.section} key={section.heading}>
                                <h2>{section.heading}</h2>
                                <p>{section.body}</p>
                                {section.links?.map((link) => (
                                    <Link className={styles.sectionLink} key={link.to} to={link.to}>
                                        {link.label}
                                    </Link>
                                ))}
                            </section>
                        ))}
                    </div>
                ) : (
                    <p className={styles.message}>Ta strona jest w przygotowaniu.</p>
                )}
                <Link className={styles.backLink} to="/">
                    Wróć do odkrywania
                </Link>
            </main>
            <Footer />
        </div>
    );
}
