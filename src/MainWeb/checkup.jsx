import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './checkup.css';

const urlEndpoint = 'https://hackathon2backend.vercel.app';

const healthFields = [
    { name: 'bodyWeight', apiName: 'body_weight', label: 'Berat badan', unit: 'kg' },
    { name: 'height', apiName: 'height', label: 'Tinggi badan', unit: 'cm' },
    { name: 'waistCircumference', apiName: 'waist_circumference', label: 'Lingkar pinggang', unit: 'cm' },
    { name: 'lila', apiName: 'lila', label: 'LILA', unit: 'cm' },
    { name: 'headCircumference', apiName: 'head_circumference', label: 'Lingkar kepala', unit: 'cm' },
    { name: 'systolicBp', apiName: 'systolic_bp', label: 'Tekanan sistolik', unit: 'mmHg' },
    { name: 'diastolicBp', apiName: 'diastolic_bp', label: 'Tekanan diastolik', unit: 'mmHg' },
    { name: 'bloodSugar', apiName: 'blood_sugar', label: 'Gula darah', unit: 'mg/dL' },
    { name: 'uricAcid', apiName: 'uric_acid', label: 'Asam urat', unit: 'mg/dL' },
    { name: 'cholesterol', apiName: 'cholesterol', label: 'Kolesterol', unit: 'mg/dL' },
];

function displayMeasurement(value, unit) {
    return value === null || value === undefined || value === ''
        ? '—'
        : `${value} ${unit}`;
}

function displayDate(value) {
    if (!value) {
        return '—';
    }

    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

async function fetchHealthStats(userToken) {
    const response = await fetch(`${urlEndpoint}/get-health-stats`, {
        method: 'POST',
        headers: {
            user_token: userToken,
        },
    });

    if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
        throw new Error('Invalid health-stats response');
    }

    return data;
}

function formatHealthSummary(summary) {
    if (typeof summary === 'string') {
        return summary;
    }

    if (Array.isArray(summary)) {
        return summary.map((log) => {
            const date = log.createdWhen ? new Date(log.createdWhen) : null;
            const timestamp = date && !Number.isNaN(date.getTime())
                ? date.toLocaleString()
                : 'Waktu tidak tersedia';
            return `${timestamp}\n${log.healthLogs ?? ''}`;
        }).join('\n\n');
    }

    if (!summary || typeof summary !== 'object') {
        return '';
    }

    const details = summary.summary;
    const lines = [
        details?.main_complaint && `Keluhan utama: ${details.main_complaint}`,
        details?.symptoms?.length && `Gejala: ${details.symptoms.join(', ')}`,
        details?.symptom_duration && `Durasi: ${details.symptom_duration}`,
        details?.symptom_frequency && `Frekuensi: ${details.symptom_frequency}`,
        details?.sleep_pattern && `Pola tidur: ${details.sleep_pattern}`,
        details?.energy_level && `Energi: ${details.energy_level}`,
        details?.mood && `Suasana hati: ${details.mood}`,
        details?.physical_activity && `Aktivitas fisik: ${details.physical_activity}`,
        details?.weekly_patterns && `Pola mingguan: ${details.weekly_patterns}`,
        details?.additional_notes && `Catatan: ${details.additional_notes}`,
        summary.doctor_attention?.length
            && `Perlu perhatian dokter: ${summary.doctor_attention.join(', ')}`,
        summary.missing_information?.length
            && `Informasi yang belum tersedia: ${summary.missing_information.join(', ')}`,
        summary.disclaimer,
    ];

    return lines.filter(Boolean).join('\n');
}


export default function CheckupInput() {
    const { state } = useLocation();
    const navigate = useNavigate();
    const userToken = state?.userToken;
    const [healthSummary, setHealthSummary] = useState('');
    const [userName, setUserName] = useState('');
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [stats, setStats] = useState({ userToken: null, records: [], error: '0' });
    const [bodyWeight, setBodyWeight] = useState('0');
    const [height, setHeight] = useState('0');
    const [waistCircumference, setWaistCircumference] = useState('0');
    const [lila, setLila] = useState('0');
    const [headCircumference, setHeadCircumference] = useState('0');
    const [systolicBp, setSystolicBp] = useState('0');
    const [diastolicBp, setDiastolicBp] = useState('0');
    const [bloodSugar, setBloodSugar] = useState('0');
    const [uricAcid, setUricAcid] = useState('0');
    const [cholesterol, setCholesterol] = useState('0');
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const formData = {
        bodyWeight,
        height,
        waistCircumference,
        lila,
        headCircumference,
        systolicBp,
        diastolicBp,
        bloodSugar,
        uricAcid,
        cholesterol,
    };
    const formSetters = {
        bodyWeight: setBodyWeight,
        height: setHeight,
        waistCircumference: setWaistCircumference,
        lila: setLila,
        headCircumference: setHeadCircumference,
        systolicBp: setSystolicBp,
        diastolicBp: setDiastolicBp,
        bloodSugar: setBloodSugar,
        uricAcid: setUricAcid,
        cholesterol: setCholesterol,
    };
    const hasUserToken = Boolean(userToken);
    const hasCurrentStats = stats.userToken === userToken;
    const records = hasCurrentStats ? stats.records : [];
    const loading = hasUserToken && !hasCurrentStats;
    const loadError = hasCurrentStats ? stats.error : '';

    useEffect(() => {
        if (!userToken) {
            return undefined;
        }

        let isCurrent = true;
        const loadStats = async () => {
            try {
                const data = await fetchHealthStats(userToken);
                if (isCurrent) {
                    setStats({ userToken, records: data, error: '' });
                }
            } catch (error) {
                console.error('Error fetching health stats', error);
                if (isCurrent) {
                    setStats({
                        userToken,
                        records: [],
                        error: 'Gagal memuat data kesehatan. Silakan coba lagi.',
                    });
                }
            }
        };

        const getUserName = async () => {
            try {
                const response = await fetch(`${urlEndpoint}/get-username`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ user_token: userToken }),
                });
                if (!response.ok) {
                    throw new Error(`Username request failed: ${response.status}`);
                }

                const name = await response.json();
                if (isCurrent) {
                    setUserName(name);
                }
            } catch (requestError) {
                console.error('Error fetching user name', requestError);
                if (isCurrent) {
                    setError('Gagal memuat nama pengguna.');
                }
            }
        };

        const getUserLogsSummary = async () => {
            try {
                const response = await fetch(`${urlEndpoint}/pre-checkup/summary`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userToken }),
                });
                if (!response.ok) {
                    throw new Error(`Request failed: ${response.status}`);
                }

                const data = await response.json();
                if (isCurrent) {
                    setHealthSummary(formatHealthSummary(data.Summary));
                    setUserName(data.Name ?? '');
                    setNotice(data.aiAvailable === false ? data.message : '');
                    setError('');
                }
            } catch (requestError) {
                console.error('Error fetching health summary', requestError);
                if (isCurrent) {
                    setError('Gagal memuat ringkasan kesehatan. Silakan coba lagi.');
                }
            }
        };

        getUserName();
        getUserLogsSummary();
        loadStats();
        return () => {
            isCurrent = false;
        };
    }, [userToken]);

    const handleFieldChange = (event) => {
        const { name, value } = event.target;
        const setFieldValue = formSetters[name];
        if (setFieldValue) {
            setFieldValue(value);
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSubmitError('');
        setSuccessMessage('');

        if (!userToken) {
            setSubmitError('Data pengguna tidak tersedia. Silakan mulai dari halaman cek kesehatan.');
            return;
        }

        const payload = {};
        for (const field of healthFields) {
            const value = Number(formData[field.name]);
            if (!Number.isFinite(value)) {
                setSubmitError(`Masukkan nilai yang valid untuk ${field.label.toLowerCase()}.`);
                return;
            }
            payload[field.apiName] = value;
        }

        setSubmitting(true);
        try {
            const response = await fetch(`${urlEndpoint}/post-health-stats`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    user_token: userToken,
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                throw new Error(`Request failed: ${response.status}`);
            }

            for (const setFieldValue of Object.values(formSetters)) {
                setFieldValue('');
            }
            setSuccessMessage('Data kesehatan berhasil disimpan.');
            navigate(`/post-checkup/${userToken}`);
        } catch (error) {
            console.error('Error submitting health stats', error);
            setSubmitError('Gagal menyimpan data kesehatan. Silakan coba lagi.');
            setSubmitting(false);
            return;
        }

        setSubmitting(false);
        try {
            const records = await fetchHealthStats(userToken);
            setStats({ userToken, records, error: '' });
        } catch (error) {
            console.error('Error refreshing health stats', error);
            setStats((current) => ({
                userToken,
                records: current.userToken === userToken ? current.records : [],
                error: 'Data tersimpan, tetapi riwayat gagal dimuat ulang.',
            }));
        }
    };

    return (
        <main className="checkup-page">
            <div id="top-contents">
                <header className="checkup-page__header">
                    <h1>Cek Kesehatan</h1>
                    <p>Riwayat dan input data pemeriksaan kesehatan pasien.</p>
                </header>

                {!hasUserToken && (
                    <p className="checkup-message checkup-message--error" role="alert">
                        Data pengguna tidak tersedia. Silakan mulai dari halaman cek kesehatan.
                    </p>
                )}
                 <section className="checkup-card" aria-labelledby="health-records-heading">
                    <h2 id="health-records-heading">Riwayat pemeriksaan</h2>
                    {loading && <p role="status">Memuat data kesehatan...</p>}
                    {loadError && (
                        <p className="checkup-message checkup-message--error" role="alert">
                            {loadError}
                        </p>
                    )}
                    {!loading && !loadError && records.length === 0 && (
                        <p>Belum ada data pemeriksaan.</p>
                    )}
                    {!loading && records.length > 0 && (
                        <div className="checkup-table-wrapper">
                            <table className="checkup-table">
                                <thead>
                                    <tr>
                                        <th scope="col">ID</th>
                                        <th scope="col">Waktu</th>
                                        {healthFields.map((field) => (
                                            <th scope="col" key={field.name}>{field.label}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {records.map((record, index) => (
                                        <tr key={record.id ?? `${record.recordedAt ?? 'record'}-${index}`}>
                                            <td>{record.id ?? '—'}</td>
                                            <td>{displayDate(record.recordedAt)}</td>
                                            {healthFields.map((field) => (
                                                <td key={field.name}>
                                                    {displayMeasurement(record[field.name], field.unit)}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

            </div>

            <div className="checkup-left-column">
                {/* 2. Ringkasan Kesehatan Pasien tepat di bawahnya */}
                {(userName || healthSummary || notice || error) && (
                    <section className="checkup-card" aria-labelledby="health-summary-heading">
                        <h2 id="health-summary-heading">Ringkasan Kesehatan Pasien</h2>
                        <div className="summary-sml">
                            {userName && <h3>Nama: {userName}</h3>}
                            {notice && <p role="status">{notice}</p>}
                            <p style={{ whiteSpace: 'pre-line' }}>{healthSummary}</p>
                        </div>
                        {error && (
                            <p className="checkup-message checkup-message--error" role="alert">
                                {error}
                            </p>
                        )}
                    </section>
                )}
            </div>


            <section className="checkup-card" aria-labelledby="new-health-record-heading">
                <h2 id="new-health-record-heading">Tambah data pemeriksaan</h2>
                {submitError && (
                    <p className="checkup-message checkup-message--error" role="alert">
                        {submitError}
                    </p>
                )}
                {successMessage && (
                    <p className="checkup-message checkup-message--success" role="status">
                        {successMessage}
                    </p>
                )}
                <form className="checkup-form" onSubmit={handleSubmit}>
                    {healthFields.map((field) => (
                        <div className="checkup-form__field" key={field.name}>
                            <label htmlFor={field.name}>
                                {field.label} ({field.unit})
                            </label>
                            <input
                                id={field.name}
                                name={field.name}
                                type="number"
                                min="0"
                                step="any"
                                value={formData[field.name]}
                                onChange={handleFieldChange}
                                required
                            />
                        </div>
                    ))}
                    <button
                        className="checkup-form__submit"
                        type="submit"
                        disabled={submitting || !hasUserToken}
                    >
                        {submitting ? 'Menyimpan...' : 'Simpan data'}
                    </button>
                </form>
            </section>
        </main>
    );
}
