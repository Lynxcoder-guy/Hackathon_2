import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './createAccount.css';

export default function CreateAccount() {
    const urlEndpoint = 'https://hackathon2backend.vercel.app';
    const { usertoken } = useParams();
    const navigate = useNavigate();
    
    const [userName, setUserName] = useState('');
    const [userEmail, setUserEmail] = useState('');
    const [userPassword, setUserPassword] = useState('');
    const [adminGroupName, setAdminGroupName] = useState('');
    const [groupError, setGroupError] = useState('');
    const [registrationMessage, setRegistrationMessage] = useState('');
    const [registrationError, setRegistrationError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const getAdminGroupName = async () => {
            if (!usertoken) {
                setGroupError('Admin token tidak tersedia.');
                return;
            }

            try {
                const response = await fetch(
                    `${urlEndpoint}/console-additional-data?user_token=${usertoken}`,
                    {
                        method: 'GET',
                        headers: {
                            Accept: 'application/json',
                        },
                    },
                );

                if (!response.ok) {
                    throw new Error(`Group name request failed: ${response.status}`);
                }

                const data = await response.json();
                if (typeof data.group_name !== 'string' || !data.group_name.trim()) {
                    throw new Error('The server did not return a valid group name.');
                }

                setAdminGroupName(data.group_name);
                setGroupError('');
            } catch (error) {
                console.error('Error fetching admin group name:', error);
                setGroupError('Nama kelompok admin tidak dapat dimuat.');
            }
        };

        getAdminGroupName();
    }, [usertoken]);

    const registerUser = async (event) => {
        event.preventDefault();
        setRegistrationMessage('');
        setRegistrationError('');
        setIsSubmitting(true);

        try {
            const response = await fetch(`${urlEndpoint}/register-user`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify({
                    user_name: userName,
                    user_password: userPassword,
                    user_email: userEmail,
                    user_group: adminGroupName,
                }),
            });

            if (!response.ok) {
                throw new Error(`Registering user failed: ${response.status}`);
            }

            const result = await response.json();
            if (typeof result !== 'boolean') {
                throw new Error('The server returned an invalid registration result.');
            }

            if (result) {
                setRegistrationMessage('Akun berhasil dibuat.');
                navigate(`/admin-console/${usertoken}`);
            } else {
                setRegistrationError('Akun dengan data tersebut sudah ada.');
            }
        } catch (error) {
            console.error('Error registering user:', error);
            setRegistrationError(
                error instanceof Error
                    ? `Akun tidak dapat dibuat: ${error.message}`
                    : 'Akun tidak dapat dibuat. Silakan coba lagi.',
            );
        } finally {
            setIsSubmitting(false);
        }
    };
     return (
        <main className="create-account-page">
            <form
                className="create-account-form"
                onSubmit={registerUser}
            >
                <h1>Buat Akun</h1>
                <p>
                    Isilah bagian ini untuk membuat akun pengguna baru yang
                    akan berada di bawah kepengurusan admin.
                </p>

                <div>
                    <label htmlFor="create-account-name">Nama pengguna</label>
                    <input
                        id="create-account-name"
                        name="user_name"
                        type="text"
                        autoComplete="name"
                        value={userName}
                        onChange={(event) => setUserName(event.target.value)}
                        required
                    />
                </div>

                <div>
                    <label htmlFor="create-account-email">Email</label>
                    <input
                        id="create-account-email"
                        name="user_email"
                        type="email"
                        autoComplete="email"
                        value={userEmail}
                        onChange={(event) => setUserEmail(event.target.value)}
                        required
                    />
                </div>

                <div>
                    <label htmlFor="create-account-password">Kata sandi</label>
                    <input
                        id="create-account-password"
                        name="user_password"
                        type="password"
                        autoComplete="new-password"
                        minLength={8}
                        value={userPassword}
                        onChange={(event) => setUserPassword(event.target.value)}
                        required
                    />
                </div>

                <button type="submit" disabled={isSubmitting || !adminGroupName}>
                    Buat akun
                </button>
                {registrationMessage && <p role="status">{registrationMessage}</p>}
                {registrationError && <p role="alert">{registrationError}</p>}
            </form>
        </main>
    );
}
