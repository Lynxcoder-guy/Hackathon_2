import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './joinCheckUp.css';

const urlEndpoint = 'https://hackathon2backend.vercel.app';

export default function JoinCheckUp() {
    const { usertoken } = useParams();
    const [userName, setUserName] = useState('');
    const [userGroup, setUserGroup] = useState('');
    const [adminCheckupPassword, setAdminCheckupPassword] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const autofill = async () => {
            try {
                const response = await fetch(`${urlEndpoint}/join-checkup/${usertoken}`, {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                    },
                });
                if (!response.ok) {
                    throw new Error(`Request failed: ${response.status}`);
                }
                const data = await response.json();
                setUserName(data.user_name);
                setUserGroup(data.user_group);
            } catch (error) {
                console.error('Error', error);
            }
        };

        autofill();
    }, [usertoken]);

    const joinCheckUp = async (event) => {
        event.preventDefault();

        try {
            const response = await fetch(`${urlEndpoint}/join-checkup/validate-key`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userName,
                    userGroup,
                    userPassword: adminCheckupPassword,
                }),
            });

            if (!response.ok) {
                throw new Error(`Request failed: ${response.status}`);
            }
            const data = await response.json();
            if (data === true){
                console.log('Joined check-up successfully');
                navigate('/checkup',{
                    state: {userToken:usertoken},
                });
            }
        } catch (error) {
            console.error('Error joining check-up', error);
        }
    };

    return (
        <main className="join-check-up">
            <section className="check-up-form">
                <h1>Ikut Cek Kesehatan</h1>
                <form onSubmit={joinCheckUp}>
                    <div>
                        <label htmlFor="check-up-name">Nama</label>
                        <input
                            className="check-input"
                            name="name"
                            type="text"
                            placeholder='Masukan nama anda yang sudah terdaftar'
                            value={userName}
                            onChange={(event) => setUserName(event.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="check-up-group">Nama grup</label>
                        <input
                            className="check-input"
                            name="group"
                            type="text"
                            autoComplete="current-password"
                            placeholder='Masukan nama kelompok anda'
                            value={userGroup}
                            onChange={(event) => setUserGroup(event.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="check-up-password">Sandi Admin</label>
                        <input
                            className="check-input"
                            name="group"
                            type="password"
                            placeholder='Masukan kata sandi akun anda yang dibuat oleh admin'
                            value={adminCheckupPassword}
                            onChange={(event) => setAdminCheckupPassword(event.target.value)}
                            required
                        />
                    </div>
                    <button type="submit">Ikuti</button>
                </form>
            </section>
        </main>
    );
}
