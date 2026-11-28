import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './simpleLogin.css';

export default function SimpleLogin() {
    const navigate = useNavigate();
    const [userName, setUserName] = useState("");
    const [groupName, setGroupName] = useState("");
    const [loginError, setLoginError] = useState("");
    const [loginMessage, setLoginMessage] = useState("");
    const urlEndpoint = "https://hackathon2backend.vercel.app";
    const simpleLoginData = async (e) => {
        e.preventDefault();
        setLoginError("");
        setLoginMessage("");

        try {
            const response = await fetch(`${urlEndpoint}/simple-login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    user_name: userName,
                    user_group: groupName })
            });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            if (typeof data.user_token !== 'string' || !data.user_token) {
                throw new Error('Server did not return a user token.');
            }
            navigate(`/homescreen/${data.user_token}`);
        }
        catch (error) {
            console.error("Error:", error);
            setLoginError("Gagal masuk. Periksa nama dan grup, lalu coba lagi.");
        }
    }
    return (
        <div className='login-page'>
        <main className="simple-login">
            <header className="simple-login__header">
                <h1 className="simple-login__title">Masuk ke grup</h1>
            </header>

            <form className="simple-login__form" onSubmit={simpleLoginData}>
                <div className="simple-login__field">
                    <label className="simple-login__label" htmlFor="simple-login-name">Nama</label>
                    <input
                        className="simple-login__input"
                        id="simple-login-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        required
                    />
                </div>

                <div className="simple-login__field">
                    <label className="simple-login__label" htmlFor="simple-login-group">Nama grup</label>
                    <input
                        className="simple-login__input"
                        id="simple-login-group"
                        name="group"
                        type="text"
                        value={groupName}
                        onChange={(e) => setGroupName(e.target.value)}
                        required
                    />
                </div>

                <button className="simple-login__submit" type="submit">Masuk</button>
                {loginError && <p role="alert">{loginError}</p>}
                {loginMessage && <p role="status">{loginMessage}</p>}
            </form>
        </main>
        </div>
    );
}