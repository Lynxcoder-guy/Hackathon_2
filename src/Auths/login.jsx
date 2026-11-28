import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './login.css';

const urlEndpoint = 'https://hackathon2backend.vercel.app';

export default function UserLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loginAdmin = async (event) => {
    event.preventDefault();
    setLoginError('');
    setIsSubmitting(true);

    try {
      const responseLogin = await fetch(`${urlEndpoint}/admin-login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_email: email,
          user_password: password,
        }),
      });
      const loginData = await responseLogin.json();

      if (!responseLogin.ok) {
        throw new Error(
          typeof loginData?.detail === 'string'
            ? loginData.detail
            : `Login failed (${responseLogin.status}).`,
        );
      }

      if (loginData?.message !== true) {
        throw new Error('Incorrect admin email or password.');
      }

      const responseToken = await fetch(`${urlEndpoint}/admin-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_email: email,
          user_password: password,
        }),
      });
      const tokenContentType = responseToken.headers.get('content-type') || '';
      const tokenData = tokenContentType.includes('application/json')
        ? await responseToken.json()
        : await responseToken.text();

      if (!responseToken.ok) {
        const detail = typeof tokenData === 'string'
          ? tokenData.trim()
          : tokenData?.detail;
        throw new Error(
          typeof detail === 'string' && detail
            ? detail
            : `Admin token request failed (${responseToken.status}).`,
        );
      }

      const adminToken = typeof tokenData === 'string'
        ? tokenData.trim()
        : tokenData?.admin_token;
      if (typeof adminToken !== 'string' || !adminToken.trim()) {
        throw new Error('The server did not return a valid admin token.');
      }

      localStorage.setItem('authToken', adminToken);
      navigate(`/admin-console/${adminToken}`);
    } catch (error) {
      console.error('Error logging in admin:', error);
      setLoginError(
        error instanceof Error ? error.message : 'Unable to log in. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className='login-page'>
    <main className="admin-login">
      <h1>Masuk ke akun Anda</h1>
      <form onSubmit={loginAdmin}>
        <div>
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            name="user_email"
            type="email"
            onChange={(event) => setEmail(event.target.value)}
            value={email}
            autoComplete="email"
            required
          />
        </div>

        <div>
          <label htmlFor="login-password">Kata sandi</label>
          <input
            id="login-password"
            name="user_password"
            type="password"
            onChange={(event) => setPassword(event.target.value)}
            value={password}
            autoComplete="current-password"
            required
          />
        </div>
        {loginError && <p role="alert">{loginError}</p>}
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Memproses...' : 'Masuk'}
        </button>
      </form>

      <p>
        Belum punya akun? <Link to="/register">Daftar</Link>
      </p>
    </main>
    </div>
  );
}
