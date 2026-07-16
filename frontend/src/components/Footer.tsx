import styles from './Footer.module.css';

function Footer() {
    const year = new Date().getFullYear();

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

                <div>
                    <div className={styles.heading}>Firma</div>
                    <p className={styles.linkText}>O nas</p>
                    <p className={styles.linkText}>Kariera</p>
                    <p className={styles.linkText}>Kontakt</p>
                </div>

                <div>
                    <div className={styles.heading}>Zasady</div>
                    <p className={styles.linkText}>Regulamin</p>
                    <p className={styles.linkText}>Polityka prywatności</p>
                </div>

                <div>
                    <div className={styles.heading}>Pomoc</div>
                    <p className={styles.linkText}>Centrum pomocy</p>
                    <p className={styles.linkText}>Zgłoś problem</p>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
