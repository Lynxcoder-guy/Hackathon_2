import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import './home.css';

const urlEndpoint = "https://hackathon2backend.vercel.app";

export default function HomeScreen() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { usertoken } = useParams();
  const [actionablePlan, setActionablePlan] = useState([]);
  const [conditionLog, setConditionLog] = useState("");
  const [userName, setUserName] = useState("");
  const [logSubmitting, setLogSubmitting] = useState(false);
  const [logError, setLogError] = useState("");
  const [logSuccess, setLogSuccess] = useState("");

  useEffect(() => {
    const getActionablePlan = async () => {
      try {
        const response = await fetch(`${urlEndpoint}/actionable-plan`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept:"application/json",
          },
          body: JSON.stringify({ userToken: usertoken }),
        });
        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`);
        }
        const data = await response.json();
        if (!Array.isArray(data.actionablePlan)) {
          throw new Error("Invalid actionable plan response");
        }
        setActionablePlan(data.actionablePlan);
      } catch (e) {
        console.error("Error fetching actionable plans", e);
      }
    };
    const getuserName = async () => {
      try {
        const response = await fetch(`${urlEndpoint}/get-username`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept:"application/json",
          },
          body: JSON.stringify({ user_token: usertoken }),
        });
        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`);
        }
        const data = await response.json();
        setUserName(data);
      } catch (e) {
        console.error("Error", e);
      }
    };
    getActionablePlan();
    getuserName();
  }, [usertoken]);

  const submitHealthLog = async (event) => {
    event.preventDefault();
    setLogError("");
    setLogSuccess("");

    if (!usertoken) {
      setLogError("Data pengguna tidak tersedia.");
      return;
    }

    const healthLogs = conditionLog.trim();
    if (!healthLogs) {
      setLogError("Tuliskan keluhan sebelum menyimpan.");
      return;
    }

    setLogSubmitting(true);
    try {
      const response = await fetch(`${urlEndpoint}/submit-health-log`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          healthLogs,
          createdWhen: new Date().toISOString(),
          userToken: usertoken,
        }),
      });

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      const submitted = await response.json();
      if (submitted !== true) {
        throw new Error("The server did not confirm the health log submission.");
      }

      setConditionLog("");
      setLogSuccess("Log kesehatan berhasil disimpan.");
    } catch (error) {
      console.error("Error submitting health log:", error);
      setLogError("Gagal menyimpan log kesehatan. Silakan coba lagi.");
    } finally {
      setLogSubmitting(false);
    }
  };

  const changeUser = () => {
    navigate(`/simple-login`)
  }

  return (
    <main className="home-screen">
      <header className="home-screen__header">
        <div className="feature-title">
          <h1 className="home-screen__title">Selamat datang {userName}</h1>
          <p>Hidup sehat dimulai dari diri sendiri</p>
        </div>
        <div className="feature-btn">
          <button onClick={() => changeUser()}>Ganti Pengguna</button>
        </div>
      </header>

      <section className="home-screen-feature">
        <h3>Ikut Cek Kesehatan</h3>
        <p>
          Jika ada kegiatan cek kesehatan di wilayah anda bisa gunakan fitur ini
          untuk memudahkan proses
        </p>
        <button
          type="button"
          onClick={() => navigate(`/join-checkup/${usertoken}`)}
        >
          Lihat Cek Kesehatan
        </button>
      </section>

      <form className="user-logs-form" onSubmit={submitHealthLog}>
        <h2>Tuliskan apa masalah kesehatan anda</h2>
        <div className="user-logs-form__field">
          <h3>Apa yang anda rasakan saat ini</h3>
          <p>
            Lagi merasa pusing, demam beberapa hari, atau badan kurang enak?
            Tulis saja keluhan Anda di sini sebelum lupa untuk di simpan dan
            jadi bahan ringkasan untuk cek kesehatan berikutnya
          </p>
          <textarea
            id="user-log-content"
            name="content"
            placeholder="Tulis log harian kamu"
            rows="4"
            value={conditionLog}
            onChange={(e) => setConditionLog(e.target.value)}
            required
          />
        </div>
        <button type="submit" disabled={logSubmitting}>
          {logSubmitting ? "Menyimpan..." : "Simpan log"}
        </button>
        {logError && <p role="alert">{logError}</p>}
        {logSuccess && <p role="status">{logSuccess}</p>}
      </form>
      <section className="actionable-plan-todo-list">
        {state?.postCheckupAiGenerated === false && (
          <p role="status">
            AI tidak tersedia untuk membuat rencana. Periksa pesan error di terminal backend.
          </p>
        )}
        {state?.postCheckupAiGenerated === true && state.postCheckupTaskCount === 0 && (
          <p role="status">
            Tidak ada tindakan khusus yang tercantum dalam saran dokter.
          </p>
        )}
        {actionablePlan.length === 0 ? (
          <p>belum ada tugas</p>
        ) : (
          actionablePlan.map((tasks) => (
            <li key={tasks.actionableTitle} className="actionable-todo">
              <h3>{tasks.actionableTitle}</h3>
              <p>{tasks.actionableDesc}</p>
            </li>
          ))
        )}
      </section>
    </main>
  );
}
