import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import './registerAdmin.css';

export default function UserRegister() {
  const urlEndpoint = 'https://hackathon2backend.vercel.app';
  const [adminName, setAdminName] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminGroupName, setAdminGroupName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [registrationError, setRegistrationError] = useState('');
  const navigate = useNavigate();

  const registerAdminData = async (e) => {
    e.preventDefault();
    setRegistrationError('');

    try {
      const response = await fetch(`${urlEndpoint}/register-admin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_name: adminName,
          user_email: adminEmail,
          user_password: adminPassword,
          user_group: adminGroupName,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        const detail = data?.detail;
        const message = Array.isArray(detail)
          ? detail.map((issue) => {
              const location = Array.isArray(issue.loc)
                ? issue.loc.filter((part) => part !== 'body').join('.')
                : '';
              return `${location ? `${location}: ` : ''}${issue.msg || 'Invalid value'}`;
            }).join('; ')
          : typeof detail === 'string'
            ? detail
            : data?.message || `Registration failed (${response.status})`;
        throw new Error(message);
      }

      const userToken = data.admin_token;
      if (typeof userToken !== 'string' || !userToken.trim()) {
        throw new Error('Registration succeeded, but the server did not return a token.');
      }
      console.log("Registering complete")
      localStorage.setItem('authToken', userToken);
      navigate(`/admin-console/${userToken}`);
    } catch (error) {
      console.error('Error registering admin:', error);
      setRegistrationError(
        error instanceof Error ? error.message : 'Unable to register. Please try again.',
      );
    }
  };

  return (
    <main className="register-admin">
      <header className="register-admin__header">
        <h1 className="register-admin__title">Buat akun</h1>
      </header>

      <form className="register-admin__form" onSubmit={registerAdminData}>
        <div className="register-admin__field">
          <label className="register-admin__label" htmlFor="register-name">Nama</label>
          <input
            className="register-admin__input"
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            value={adminName}
            onChange={(e) => setAdminName(e.target.value)}
            required
          />
        </div>

        <div className="register-admin__field">
          <label className="register-admin__label" htmlFor="register-group">Nama grup</label>
          <input
            className="register-admin__input"
            id="register-group"
            name="group"
            type="text"
            value={adminGroupName}
            onChange={(e) => setAdminGroupName(e.target.value)}
            required
          />
        </div>

        <div className="register-admin__field">
          <label className="register-admin__label" htmlFor="register-email">Email</label>
          <input
            className="register-admin__input"
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            value={adminEmail}
            onChange={(e) => setAdminEmail(e.target.value)}
            required
          />
        </div>

        <div className="register-admin__field">
          <label className="register-admin__label" htmlFor="register-password">Kata sandi</label>
          <input
            className="register-admin__input"
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={adminPassword}
            onChange={(e) => setAdminPassword(e.target.value)}
            required
          />
        </div>

        <button className="register-admin__submit" type="submit">Daftar</button>
        {registrationError && <p role="alert">{registrationError}</p>}
      </form>

      <p className="register-admin__login-prompt">
        Sudah punya akun? <Link className="register-admin__login-link" to="/login">Masuk</Link>
      </p>
    </main>
  );
}
