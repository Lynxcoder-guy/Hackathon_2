import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./checkUserData.css";

const healthFields = [
  { name: "bodyWeight", label: "Berat badan", unit: "kg" },
  { name: "height", label: "Tinggi badan", unit: "cm" },
  { name: "waistCircumference", label: "Lingkar pinggang", unit: "cm" },
  { name: "lila", label: "LILA", unit: "cm" },
  { name: "headCircumference", label: "Lingkar kepala", unit: "cm" },
  { name: "systolicBp", label: "Tekanan sistolik", unit: "mmHg" },
  { name: "diastolicBp", label: "Tekanan diastolik", unit: "mmHg" },
  { name: "bloodSugar", label: "Gula darah", unit: "mg/dL" },
  { name: "uricAcid", label: "Asam urat", unit: "mg/dL" },
  { name: "cholesterol", label: "Kolesterol", unit: "mg/dL" },
];

function displayMeasurement(value, unit) {
  return value === null || value === undefined || value === ""
    ? "—"
    : `${value} ${unit}`;
}

function displayDate(value) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

async function fetchHealthStats(userToken) {
  console.info("[CheckUserDetail] Requesting health stats");
  const response = await fetch("https://hackathon2backend.vercel.app/get-health-stats", {
    method: "POST",
    headers: {
      user_token: userToken,
    },
  });
  console.info("[CheckUserDetail] Health-stats response:", {
    status: response.status,
    ok: response.ok,
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("Invalid health-stats response");
  }

  console.info("[CheckUserDetail] Health-stat records received:", data.length);
  return data;
}

export default function CheckUserDetail() {
  const urlEndpoint = "https://hackathon2backend.vercel.app";
  const navigate = useNavigate();
  const { usertoken, managedUserToken } = useParams();
  const [userName, setUserName] = useState("");
  const [userHealthstats, setUserHealthstats] = useState([]);
  const [healthStatsLoading, setHealthStatsLoading] = useState(false);
  const [healthStatsError, setHealthStatsError] = useState("");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [doctorAdvice, setDoctorAdvice] = useState("");

  const handleBack = () => {
    navigate(`/admin-console/${usertoken}`);
  };

  const handleDeleteUser = async (event) => {
    event.preventDefault();
    setDeleteError("");
    setIsDeleting(true);

    try {
      const response = await fetch(`${urlEndpoint}/delete-user`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          admin_token: usertoken,
          user_token: managedUserToken,
          user_password: deletePassword,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data?.detail === "string"
            ? data.detail
            : `Delete request failed: ${response.status}`,
        );
      }

      if (data?.success !== true) {
        throw new Error("The server did not confirm user deletion.");
      }

      navigate(`/admin-console/${usertoken}`);
    } catch (error) {
      console.error("Error deleting managed user:", error);
      setDeleteError(
        error instanceof Error
          ? error.message
          : "Gagal menghapus pengguna. Silakan coba lagi.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    if (!managedUserToken) {
      console.warn(
        "[CheckUserDetail] No managed user token; skipping data requests",
      );
      return undefined;
    }

    let isCurrent = true;
    const loadUserData = async () => {
      console.info("[CheckUserDetail] Loading managed user data");
      setHealthStatsLoading(true);
      setHealthStatsError("");
      try {
        const nameResponse = await fetch(`${urlEndpoint}/get-username`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_token: managedUserToken }),
        });
        if (!nameResponse.ok) {
          throw new Error(`Username request failed: ${nameResponse.status}`);
        }
        const name = await nameResponse.json();
        const records = await fetchHealthStats(managedUserToken);

        if (isCurrent) {
          setUserName(name);
          setUserHealthstats(records);
          console.info("[CheckUserDetail] Managed user data loaded");
        }
      } catch (error) {
        console.error("Error fetching managed user data:", error);
        if (isCurrent) {
          setHealthStatsError("Gagal memuat data pengguna. Silakan coba lagi.");
        }
      } finally {
        if (isCurrent) {
          setHealthStatsLoading(false);
        }
      }
    };

    const getDoctorAdvice = async () => {
      try {
        const responseAdvice = await fetch(`${urlEndpoint}/get-advice`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            userToken: usertoken,
          }),
        });
        if (!responseAdvice.ok) {
          throw new Error(
            `Fetching doctor advice failed ${responseAdvice.status}`,
          );
        }
        const doctor = await responseAdvice.json();
        if (doctor.advice === false) {
          console.log("Advice wasnt created yet");
        }
        setDoctorAdvice(doctor.advice);
        console.log(`Setting advice success ${responseAdvice.status}`);
      } catch (e) {
        console.error("Error", e);
      }
    };

    getDoctorAdvice();
    loadUserData();
    return () => {
      isCurrent = false;
    };
  }, [managedUserToken]);

  return (
    <main className="check-user-detail">
      <div className="content-part">
        <div className="content-wrapper">
              <h1>Akun {userName}</h1>
  <p className="cover-subtitle">Riwayat pemeriksaan kesehatan</p>
          <section aria-labelledby="health-records-heading">
            <h2 id="health-records-heading">Riwayat pemeriksaan</h2>
            {healthStatsLoading && (
              <p role="status">Memuat data kesehatan...</p>
            )}
            {healthStatsError && <p role="alert">{healthStatsError}</p>}
            {!managedUserToken && (
              <p role="alert">Data pengguna tidak tersedia.</p>
            )}
            {managedUserToken &&
              !healthStatsLoading &&
              !healthStatsError &&
              userHealthstats.length === 0 && (
                <p>Belum ada data pemeriksaan.</p>
              )}
            {!healthStatsLoading && userHealthstats.length > 0 && (
              <div className="checkup-table-wrapper">
                <table className="checkup-table">
                  <thead>
                    <tr>
                      <th scope="col">ID</th>
                      <th scope="col">Waktu</th>
                      {healthFields.map((field) => (
                        <th scope="col" key={field.name}>
                          {field.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {userHealthstats.map((record, index) => (
                      <tr
                        key={
                          record.id ??
                          `${record.recordedAt ?? "record"}-${index}`
                        }
                      >
                        <td>{record.id ?? "—"}</td>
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
          <div className="check-user-actions">
            <button className="home-button" onClick={handleBack}>
              Kembali
            </button>
            <button
              className="delete-user-button"
              type="button"
              onClick={() => {
                setDeletePassword("");
                setDeleteError("");
                setIsDeleteDialogOpen(true);
              }}
              disabled={!managedUserToken}
            >
              Hapus pengguna
            </button>
          </div>
          {isDeleteDialogOpen && (
            <div className="delete-user-modal">
              <section
                className="delete-user-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-user-title"
              >
                <h2 id="delete-user-title">Hapus akun {userName}?</h2>
                <p>
                  Masukkan kata sandi pengguna untuk mengonfirmasi penghapusan.
                </p>
                <form className="delete-user-form" onSubmit={handleDeleteUser}>
                  <label htmlFor="delete-user-password">
                    Kata sandi pengguna
                  </label>
                  <input
                    id="delete-user-password"
                    type="password"
                    autoComplete="current-password"
                    value={deletePassword}
                    onChange={(event) => setDeletePassword(event.target.value)}
                    required
                  />
                  {deleteError && <p role="alert">{deleteError}</p>}
                  <div className="delete-user-dialog__actions">
                    <button
                      type="button"
                      onClick={() => setIsDeleteDialogOpen(false)}
                      disabled={isDeleting}
                    >
                      Batal
                    </button>
                    <button type="submit" disabled={isDeleting}>
                      {isDeleting ? "Menghapus..." : "Konfirmasi hapus"}
                    </button>
                  </div>
                </form>
              </section>
            </div>
          )}
          <section className="doctor-advice-heading">
            <h2 id="doctor-advice-heading">Saran Dokter</h2>
            {typeof doctorAdvice === "string" &&
            doctorAdvice.trim().length > 0 ? (
              <p>{doctorAdvice}</p>
            ) : (
              <p>Belum ada saran dokter.</p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
