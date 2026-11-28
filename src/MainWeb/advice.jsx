import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './advice.css';

export default function AdvicePostCheckup() {
    const urlEndpoint = 'https://hackathon2backend.vercel.app';
    const { usertoken } = useParams();
    const navigate = useNavigate();
    const [advice, setAdvice] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');
    const [actionableToDo, setActionableToDo] = useState([]);

    const submitActionablePlan = async (tasks) => {
        const response = await fetch(`${urlEndpoint}/save-actionable-plan`, {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                userToken: usertoken,
                actionablePlan: tasks,
            }),
        });
        if (!response.ok) {
            throw new Error(`Saving manual plan failed: ${response.status}`);
        }
        if (await response.json() !== true) {
            throw new Error('The server did not confirm the manual plan.');
        }
    };

    const updateActionableTask = (index, field, value) => {
        setActionableToDo((tasks) => tasks.map((task, taskIndex) => (
            taskIndex === index ? { ...task, [field]: value } : task
        )));
    };

    const addActionableTask = () => {
        setActionableToDo((tasks) => [...tasks, { title: '', description: '' }]);
    };

    const removeActionableTask = (index) => {
        setActionableToDo((tasks) => tasks.filter((_, taskIndex) => taskIndex !== index));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSubmitError('');

        if (!usertoken) {
            setSubmitError('Data pengguna tidak tersedia.');
            return;
        }

        const manualTasks = actionableToDo
            .map((task) => ({
                title: task.title.trim(),
                description: task.description.trim(),
            }))
            .filter((task) => task.title || task.description);
        if (manualTasks.some((task) => !task.title || !task.description)) {
            setSubmitError('Isi judul dan deskripsi untuk setiap tindakan manual.');
            return;
        }

        try {
            setSubmitting(true);
            const response = await fetch(`${urlEndpoint}/post-checkup`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    userToken: usertoken,
                    originalAdvice: advice.trim(),
                })
            });

            if (!response.ok) {
                throw new Error(`Request failed: ${response.status}`);
            }
            const result = await response.json();
            if (manualTasks.length > 0) {
                await submitActionablePlan(manualTasks);
            }
            navigate(`/homescreen/${usertoken}`, {
                state: {
                    postCheckupAiGenerated: result.aiGenerated,
                    postCheckupTaskCount: Array.isArray(result.actionablePlan)
                        ? result.actionablePlan.length + manualTasks.length
                        : 0,
                },
            });
        } catch (error) {
            console.error('Error submitting advice', error);
            setSubmitError('Gagal mengirim masukan. Silakan coba lagi.');
            setSubmitting(false);
        }
    }

    return (
        <main className="post-checkup-page">
            <h1>Masukan</h1>
            {submitError && <p role="alert">{submitError}</p>}
            <form onSubmit={handleSubmit}>
                <label htmlFor="input-advice">Tuliskan saran dokter</label>
                <textarea
                    id="input-advice"
                    className="input-advice"
                    placeholder="Tuliskan saran dokter di sini"
                    value={advice}
                    rows={7}
                    required
                    onChange={(event) => setAdvice(event.target.value)}
                />
                <button type="submit" disabled={submitting}>
                    {submitting ? 'Mengirim...' : 'Kirim masukan'}
                </button>
            </form>
            <div className="manual-actionable-plan">
                <h3>Masukan To Do list</h3>
                <p>Tuliskan tindakan yang perlu dilakukan pasien.</p>
                {actionableToDo.map((task, index) => (
                    <fieldset key={index}>
                        <legend>Tindakan {index + 1}</legend>
                        <label htmlFor={`manual-action-title-${index}`}>Judul tindakan</label>
                        <input
                            id={`manual-action-title-${index}`}
                            className="to-do-input"
                            value={task.title}
                            maxLength={225}
                            disabled={submitting}
                            onChange={(event) => updateActionableTask(index, 'title', event.target.value)}
                            placeholder="Contoh: Minum obat"
                        />
                        <label htmlFor={`manual-action-description-${index}`}>Deskripsi</label>
                        <textarea
                            id={`manual-action-description-${index}`}
                            value={task.description}
                            maxLength={225}
                            disabled={submitting}
                            onChange={(event) => updateActionableTask(index, 'description', event.target.value)}
                            placeholder="Contoh: Minum satu tablet setiap hari setelah makan"
                        />
                        <button
                            type="button"
                            disabled={submitting}
                            onClick={() => removeActionableTask(index)}
                        >
                            Hapus tindakan
                        </button>
                    </fieldset>
                ))}
                <button type="button" disabled={submitting} onClick={addActionableTask}>
                    Tambah tindakan
                </button>
            </div>
        </main>
    )
}