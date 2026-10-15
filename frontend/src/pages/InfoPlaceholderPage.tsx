import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import Footer from '../components/Footer';
import Header from '../components/Header';
import styles from './InfoPlaceholderPage.module.css';

type InfoPageContent = {
    title: string;
    intro?: string;
    draftNotice?: string;
    reportTemplate?: string;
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
                    { label: 'Ustawa o świadczeniu usług drogą elektroniczną (ISAP)', href: 'https://isap.sejm.gov.pl/isap.nsf/download.xsp/WDU20240001513/T/D20241513L.pdf' },
                    { label: 'Informacje UOKiK o prawach konsumenta', href: 'https://prawakonsumenta.uokik.gov.pl/prawo-do-informacji/' },
                ],
            },
        ],
    },
    privacy: {
        title: 'Polityka prywatności',
        draftNotice: 'Szkic informacyjny — nie publikuj go jako kompletnej polityki. Brakuje potwierdzonej tożsamości i kontaktu administratora, podstaw prawnych dla poszczególnych celów, okresów przechowywania oraz listy dostawców i transferów danych.',
        intro: 'Poniżej opisujemy dane, które obecna wersja aplikacji może przetwarzać. Przed uruchomieniem usługi operator musi potwierdzić te informacje i uzupełnić brakujące elementy.',
        sections: [
            {
                heading: '1. Administrator danych',
                body: 'Dane administratora, jego adres i kontakt do spraw prywatności nie zostały jeszcze podane. Przed publikacją należy wpisać pełną nazwę operatora, adres, działający kanał kontaktowy oraz dane inspektora ochrony danych, jeśli został wyznaczony.',
            },
            {
                heading: '2. Jakie dane obejmuje aplikacja',
                body: 'Kod obsługuje dane konta (imię, e-mail, rola i status konta), oferty (opis, miasto, adres, współrzędne i zdjęcia), rezerwacje (termin, liczba gości, cena i status), wiadomości, opinie, ulubione oraz prośby o rolę gospodarza. Hasła są przechowywane jako hashe, a nie w postaci jawnej.',
            },
            {
                heading: '3. Cele i podstawy przetwarzania',
                body: 'Dane są potrzebne do logowania, wyświetlania ofert, obsługi próśb o rezerwację, komunikacji, opinii i funkcji gospodarza. Administrator musi przypisać każdemu celowi właściwą podstawę prawną, określić niezbędny zakres danych i udokumentować okres ich przechowywania; tych decyzji nie da się ustalić z kodu aplikacji.',
            },
            {
                heading: '4. Odbiorcy i usługi zewnętrzne',
                body: 'Podczas tworzenia lub edycji oferty jej adres jest wysyłany do Nominatim (OpenStreetMap), aby wyznaczyć współrzędne. Przy wyświetlaniu mapy przeglądarka pobiera kafelki od OpenStreetMap. Serwer udostępnia publicznie zdjęcia dodane do ofert, dlatego nie należy umieszczać w nich poufnych informacji. Operator powinien uzupełnić listę dostawców hostingu, bazy danych, kopii zapasowych i ewentualnych transferów poza EOG.',
                resources: [
                    { label: 'Polityka prywatności OpenStreetMap Foundation', href: 'https://osmfoundation.org/wiki/Privacy_Policy' },
                ],
            },
            {
                heading: '5. Pliki i pamięć przeglądarki',
                body: 'Frontend przechowuje token logowania JWT oraz ustawienia ukrytych powiadomień w localStorage przeglądarki. Nie jest to cookie, ale dane pozostają w przeglądarce do ich usunięcia lub wylogowania (token). Przed publikacją trzeba sprawdzić również konfigurację hostingu i innych usług, które mogą używać własnych plików lub identyfikatorów.',
            },
            {
                heading: '6. Okres przechowywania',
                body: 'Aplikacja nie definiuje kompletnego harmonogramu retencji dla kont, rezerwacji, wiadomości, opinii i kopii zapasowych. Operator musi ustalić okres dla każdej kategorii, zasady usunięcia konta oraz sposób ograniczenia lub anonimizacji danych, których nie trzeba już przechowywać.',
            },
            {
                heading: '7. Prawa osób, których dane dotyczą',
                body: 'Zależnie od podstawy prawnej mogą przysługiwać prawa dostępu do danych, sprostowania, usunięcia, ograniczenia przetwarzania, przenoszenia i sprzeciwu, a także prawo wniesienia skargi do organu nadzorczego. Żądania należy kierować do administratora — jego kontakt trzeba uzupełnić przed publikacją.',
                resources: [
                    { label: 'UODO: prawa osób i obowiązek informacyjny', href: 'https://uodo.gov.pl/pl/645/4097' },
                    { label: 'RODO — rozporządzenie (UE) 2016/679', href: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj' },
                ],
            },
            {
                heading: '8. Co trzeba uzupełnić',
                body: 'Przed użyciem tej strony jako właściwej informacji o prywatności należy potwierdzić administratora, cele i podstawy prawne, retencję, dostawców, zabezpieczenia, procedurę realizacji praw oraz ustawienia produkcyjnego hostingu. Wymagana jest też weryfikacja dokumentu przez administratora danych.',
            },
        ],
    },
    help: {
        title: 'Centrum pomocy',
        intro: 'Odpowiedzi na najczęstsze pytania o wyszukiwanie ofert, rezerwacje i korzystanie z konta.',
        sections: [
            {
                heading: 'Jak znaleźć ofertę?',
                body: 'Wybierz miasto, daty pobytu i liczbę gości, a następnie użyj kategorii lub filtrów. Na karcie oferty otwórz szczegóły, aby sprawdzić opis, zdjęcia, cenę, limit gości i oceny.',
            },
            {
                heading: 'Jak działa rezerwacja?',
                body: 'W szczegółach oferty wybierz daty i liczbę gości, a potem wyślij prośbę. Do czasu odpowiedzi gospodarza rezerwacja ma status oczekującej. Po potwierdzeniu znajdziesz ją na liście rezerwacji.',
                links: [{ label: 'Otwórz rezerwacje', to: '/reservations' }],
            },
            {
                heading: 'Jak napisać do gospodarza?',
                body: 'Otwórz Wiadomości, aby przejść do rozmowy dotyczącej oferty lub rezerwacji. Nie wysyłaj w wiadomościach haseł ani danych kart płatniczych.',
                links: [{ label: 'Otwórz wiadomości', to: '/messages' }],
            },
            {
                heading: 'Jak zarządzać ofertą?',
                body: 'Konto gospodarza pozwala dodawać i edytować oferty, zarządzać zdjęciami, sprawdzać kalendarz oraz odpowiadać na prośby o rezerwację. Opcje te są dostępne po przyznaniu roli gospodarza.',
                links: [{ label: 'Przejdź do panelu gospodarza', to: '/host' }],
            },
            {
                heading: 'Nie możesz skorzystać z funkcji?',
                body: 'Sprawdź, czy jesteś zalogowany i czy konto ma odpowiednią rolę. Jeśli strona nadal nie działa, opisz kroki prowadzące do problemu na stronie zgłoszeń.',
                links: [{ label: 'Zgłoś problem', to: '/pages/report' }],
            },
        ],
    },
    report: {
        title: 'Zgłoś problem',
        intro: 'Dobry opis ułatwia odtworzenie i naprawę błędu. Formularz wysyłający zgłoszenia nie jest jeszcze podłączony, ale możesz przygotować opis według poniższego wzoru.',
        reportTemplate: 'Strona lub adres URL:\nData i przybliżona godzina:\nUrządzenie i przeglądarka:\nKroki prowadzące do problemu:\nOczekiwany rezultat:\nRzeczywisty rezultat:',
        sections: [
            {
                heading: 'Opisz problem',
                body: 'Podaj nazwę strony, kolejność działań przed wystąpieniem błędu oraz komunikat, który widzisz. Jeśli problem pojawia się tylko czasami, napisz, jak często.',
            },
            {
                heading: 'Dołącz bezpieczne szczegóły',
                body: 'Warto podać typ urządzenia, system i nazwę przeglądarki. Zrzut ekranu może pomóc, ale przed udostępnieniem usuń z niego dane osobowe i informacje o rezerwacji.',
            },
            {
                heading: 'Nie udostępniaj sekretów',
                body: 'Nie wpisuj haseł, kodów logowania, tokenów, numerów kart ani pełnych danych dokumentów. RentCloud nigdy nie potrzebuje hasła do diagnozowania problemu.',
            },
            {
                heading: 'Sprawa dotycząca rezerwacji',
                body: 'Jeśli pytanie dotyczy terminu lub konkretnej oferty, skontaktuj się z gospodarzem w wiadomościach. Ogólny kanał wsparcia technicznego zostanie wskazany po skonfigurowaniu danych kontaktowych operatora.',
                links: [{ label: 'Otwórz wiadomości', to: '/messages' }],
            },
        ],
    },
};

export default function InfoPlaceholderPage() {
    const [copyMessage, setCopyMessage] = useState('');
    const { slug } = useParams();
    const page = slug ? pages[slug] : undefined;

    async function copyReportTemplate() {
        try {
            if (!navigator.clipboard?.writeText || !page?.reportTemplate) {
                throw new Error('Clipboard is unavailable');
            }

            await navigator.clipboard.writeText(page.reportTemplate);
            setCopyMessage('Szablon skopiowano do schowka.');
        } catch {
            setCopyMessage('Nie udało się skopiować. Zaznacz i skopiuj tekst ręcznie.');
        }
    }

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
                {page.reportTemplate ? (
                    <div className={styles.reportTemplate}>
                        <pre>{page.reportTemplate}</pre>
                        <button
                            className={styles.copyButton}
                            type="button"
                            onClick={() => void copyReportTemplate()}
                        >
                            Kopiuj szablon
                        </button>
                        <p aria-live="polite" className={styles.copyMessage}>
                            {copyMessage}
                        </p>
                    </div>
                ) : null}
                <Link className={styles.backLink} to="/">
                    Wróć do odkrywania
                </Link>
            </main>
            <Footer />
        </div>
    );
}
