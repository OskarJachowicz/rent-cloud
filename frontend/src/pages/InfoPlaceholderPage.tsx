import { Link, useParams } from 'react-router-dom';

import Footer from '../components/Footer';
import Header from '../components/Header';
import styles from './InfoPlaceholderPage.module.css';

type InfoPageContent = {
    title: string;
    intro?: string;
    draftNotice?: string;
    sections?: {
        heading: string;
        body: string;
        links?: { label: string; to: string }[];
        resources?: { label: string; href: string }[];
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
    terms: {
        title: 'Regulamin RentCloud',
        draftNotice: 'Wersja robocza — nie jest gotowym regulaminem do wdrożenia. Przed publikacją operator musi uzupełnić dane firmy, zasady płatności i odwołań, odpowiedzialność stron oraz procedurę reklamacyjną.',
        intro: 'Ten szkic opisuje sposób działania obecnej wersji RentCloud. Nie zastępuje pełnych warunków świadczenia usług ani umów między gościem a gospodarzem.',
        sections: [
            {
                heading: '1. Zakres usługi',
                body: 'RentCloud udostępnia narzędzia do przeglądania ofert, prowadzenia kont, zapisywania ulubionych miejsc, wysyłania próśb o rezerwację i komunikacji. Gospodarze mogą zarządzać ofertami i odpowiadać na rezerwacje.',
            },
            {
                heading: '2. Konto użytkownika',
                body: 'Korzystając z funkcji konta, podawaj aktualne dane i chroń swoje dane logowania. Nie udostępniaj konta innym osobom ani nie podszywaj się pod innych użytkowników.',
            },
            {
                heading: '3. Publikowanie ofert',
                body: 'Gospodarz odpowiada za zgodność opisu, zdjęć, ceny, limitu gości i dostępności z rzeczywistą ofertą oraz za posiadanie praw do publikowanych materiałów. Przed potwierdzeniem pobytu sprawdź szczegóły bezpośrednio z gospodarzem.',
            },
            {
                heading: '4. Prośby i potwierdzenia rezerwacji',
                body: 'Gość wybiera daty i liczbę osób, a aplikacja sprawdza dostępność oraz limit gości. Wysłana prośba otrzymuje status oczekujący; dopiero akceptacja gospodarza zmienia ją na potwierdzoną. Aplikacja oblicza łączną cenę na podstawie ceny za noc i liczby nocy.',
            },
            {
                heading: '5. Płatności i odwołania',
                body: 'Obecna wersja aplikacji nie udostępnia płatności online ani procesu zwrotów. Terminy płatności, dodatkowe opłaty, zasady anulowania oraz sposób rozwiązywania sporów nie są tu jeszcze określone i muszą zostać uzgodnione przed uruchomieniem usługi dla użytkowników.',
            },
            {
                heading: '6. Wiadomości i opinie',
                body: 'Wiadomości służą do ustalania spraw związanych z ofertą i pobytem. Opinie powinny być rzetelne, związane z rzeczywistym doświadczeniem i nie mogą naruszać praw innych osób.',
            },
            {
                heading: '7. Zasady korzystania',
                body: 'Nie używaj serwisu do działań niezgodnych z prawem, publikowania treści wprowadzających w błąd, nękania ani prób uzyskania dostępu do cudzych kont lub danych. Zgłoszenia dotyczące problemów można opisać na stronie „Zgłoś problem”.',
                links: [{ label: 'Przejdź do strony zgłoszeń', to: '/pages/report' }],
            },
            {
                heading: '8. Informacje wymagające uzupełnienia',
                body: 'Przed użyciem regulaminu jako wiążącego dokumentu należy podać tożsamość i dane kontaktowe operatora, ustalić kto zawiera umowę najmu, określić status gospodarzy, opłaty, odwołania, reklamacje oraz zasady odpowiedzialności. Ten szkic wymaga weryfikacji prawnej.',
                resources: [
                    { label: 'Ustawa o świadczeniu usług drogą elektroniczną (ISAP)', href: 'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20020120144' },
                    { label: 'Informacje UOKiK o prawach konsumenta', href: 'https://prawakonsumenta.uokik.gov.pl/prawo-do-informacji/' },
                ],
            },
        ],
    },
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
            <main className={`${styles.content} ${page.sections && page.sections.length > 3 ? styles.longForm : ''}`}>
                <p className={styles.eyebrow}>RentCloud</p>
                <h1>{page.title}</h1>
                {page.draftNotice ? <p className={styles.draftNotice}>{page.draftNotice}</p> : null}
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
                                {section.resources?.map((resource) => (
                                    <a
                                        className={styles.sectionLink}
                                        href={resource.href}
                                        key={resource.href}
                                        rel="noreferrer"
                                        target="_blank"
                                    >
                                        {resource.label}
                                    </a>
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
