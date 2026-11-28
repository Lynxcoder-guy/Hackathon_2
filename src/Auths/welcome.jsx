import { Link } from 'react-router-dom';
import './welcome.css';

export default function WelcomeScreen() {
    return (
        <main className="welcome">
            <header className="welcome__header">
                <h1 className="welcome__title">Selamat datang HealthNoter</h1>
                <p className="welcome__description">
                    Mudahkan anda untuk Memantau dan Mencatat data kesehatan anda untuk mempermudah pengecekan kesehatan.
                </p>
            </header>

            <section className="welcome__options" aria-label="Pilihan masuk">
                <article className="welcome__option">
                    <h2 className="welcome__option-title">Untuk admin</h2>
                    <p className="welcome__option-description">
                        Untuk admin masuk lewat sini untuk mengurus akun lain
                    </p>
                    <div className="welcome__actions">
                        <Link className="welcome__button" to="/register">
                            Daftar sebagai admin
                        </Link>
                        <Link className="welcome__button welcome__button--secondary" to="/login">
                            Masuk ke konsol admin
                        </Link>
                    </div>
                </article>

                <article className="welcome__option">
                    <h2 className="welcome__option-title">Masuk sederhana</h2>
                    <p className="welcome__option-description">
                        Untuk pengguna masuk lewat sini 
                    </p>
                    <Link className="welcome__button" to="/simple-login">
                        Masuk sederhana
                    </Link>
                </article>
            </section>
        </main>
    );
}