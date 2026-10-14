import { Link } from 'react-router-dom';

import styles from './Footer.module.css';

function Footer() {
    const year = new Date().getFullYear();
    const sections = [
        {
            heading: 'Firma',
            links: [
                { label: 'O nas', to: '/pages/about' },
                { label: 'Kariera', to: '/pages/careers' },
                { label: 'Kontakt', to: '/pages/contact' },
            ],
        },
        {
            heading: 'Zasady',
            links: [
                { label: 'Regulamin', to: '/pages/terms' },
                { label: 'Polityka prywatności', to: '/pages/privacy' },
            ],
        },
        {
            heading: 'Pomoc',
            links: [
                { label: 'Centrum pomocy', to: '/pages/help' },
                { label: 'Zgłoś problem', to: '/pages/report' },
            ],
        },
    ];

    return (
        <footer className={styles.footer}>
            <div className={styles.content}>
                <div>
                    <div className={styles.brand}>RentCloud</div>
                    <p className={styles.copy}>
                        © {year} RentCloud Sp. z o.o. Wszelkie
                        <br />
                        prawa zastrzeżone.
                    </p>
                </div>

                {sections.map((section) => (
                    <div key={section.heading}>
                        <div className={styles.heading}>{section.heading}</div>
                        {section.links.map((link) => (
                            <Link className={styles.linkText} key={link.to} to={link.to}>
                                {link.label}
                            </Link>
                        ))}
                    </div>
                ))}
            </div>
        </footer>
    );
}

export default Footer;
