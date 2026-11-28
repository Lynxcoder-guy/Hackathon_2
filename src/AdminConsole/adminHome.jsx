import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import "./adminHome.css";

const urlEndpoint = "https://hackathon2backend.vercel.app";

export default function HomeAdmin() {
  const { usertoken } = useParams();
  const navigate = useNavigate();
  const [adminName, setAdminName] = useState("");
  const [groupName, setGroupName] = useState("");
  const [memberNumber, setMemberNumber] = useState(null);
  const [managedUsers, setManagedUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const getAdminData = async () => {
      try {
        const adminResponse = await fetch(
          `${urlEndpoint}/admin-name/${usertoken}`,
          {
            method: "POST",
            headers: {
              Accept: "application/json",
            },
          },
        );
        if (!adminResponse.ok) {
          throw new Error(`Admin name request failed: ${adminResponse.status}`);
        }

        //For fetching the name for the UI
        const adminData = await adminResponse.json();
        setAdminName(adminData);

        const usersResponse = await fetch(
          `${urlEndpoint}/get-managed-users/${usertoken}`,
          {
            method: "GET",
            headers: {
              user_token: usertoken,
            },
          },
        );

        if (!usersResponse.ok) {
          throw new Error(
            `Managed users request failed: ${usersResponse.status}`,
          );
        }

        const additionalResponse = await fetch(
          `${urlEndpoint}/console-additional-data?user_token=${usertoken}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
          },
        );
        if (!additionalResponse.ok) {
          throw new Error(
            `Additional data request failed: ${additionalResponse.status}`,
          );
        }

        //Additional data like Group Name and how many users being managed
        const additionalData = await additionalResponse.json();
        const users = await usersResponse.json();
        if (!Array.isArray(users)) {
          throw new Error("The server returned an invalid managed-users list.");
        }
        setGroupName(additionalData.group_name);
        setMemberNumber(additionalData.managed_users);
        setManagedUsers(users);
        setError("");
      } catch (fetchError) {
        console.error("Error fetching admin data:", fetchError);
        setError("Could not load admin data.");
      } finally {
        setIsLoading(false);
      }
    };
    getAdminData();
  }, [usertoken]);

  const handleCreateAccount = async () => {
    navigate(`/create-new-account/${usertoken}`);
  };

  return (
    <>
      <div className="cover"></div>
        <div className="content-cover">
          <main className="admin-home">
            <section className="console-header">
              <div className="title-text">
                <h1>Halaman Admin {adminName}</h1>
                <p>Pusat kendali untuk admin mengurus akun-akun lainnya</p>
              </div>
              <ul className="additional-data">
                <li>
                  <h4>Nama Kelompok: {groupName}</h4>
                </li>
                <li>
                  <h4>Jumlah Pengguna: {memberNumber ?? ""}</h4>
                </li>
              </ul>
              <button
                className="add-new-account"
                onClick={() => handleCreateAccount()}
              >
                + buat akun baru
              </button>
            </section>
            {isLoading && <p role="status">Loading admin data...</p>}
            {error && <p role="alert">{error}</p>}
            {!isLoading && !error && (
              <div className="managed-lists">
                {managedUsers.length === 0 ? (
                  <p>List is empty.</p>
                ) : (
                  <ul className="managed-lists">
                    {managedUsers.map((user) => (
                      <li className="managed-list-points" key={user.user_token}>
                        <Link
                          className="user-link"
                          to={`/admin-console/${usertoken}/check-user/${user.user_token}`}
                        >
                          {user.user_name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </main>
        </div>
    </>
  );
}
