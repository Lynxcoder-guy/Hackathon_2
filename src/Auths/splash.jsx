import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './splash.css';

export default function Splash(){
    const navigate = useNavigate();

    useEffect(() => {
        const userToken = localStorage.getItem('athToken');
        const hasValidToken = userToken && userToken !== 'undefined' && userToken !== 'null';

        if (hasValidToken) {
            navigate(`/admin-console/${userToken}`);
        } else {
            localStorage.removeItem('authToken');
            navigate('/welcome');
        }
    }, [navigate]);

    return (
        <main className="splash">
            <section className="splash__content" aria-live="polite">
                <h1 className="splash__title">Hackathon 2</h1>
                <p className="splash__message">Memeriksa sesi...</p>
            </section>
        </main>
    );
}