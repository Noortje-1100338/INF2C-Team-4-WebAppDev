import { UserRound } from "lucide-react";
import { useAuthContext } from "../context/authContext";
import "./profilePage.css";

function ProfilePage() {
  const { user } = useAuthContext();

  if (!user) {
    return <main className="profile-page">You need to be logged in.</main>;
  }

  return (
    <main className="profile-page">
      <header className="profile-header">
        <p className="modal-eyebrow">Account</p>
        <h1>My profile</h1>
        <p>Your member information and account status.</p>
      </header>

      <section className="profile-card" aria-labelledby="profile-name">
        <div className="profile-identity">
          <div className="profile-avatar" aria-hidden="true">
            <UserRound size={32} />
          </div>
          <div>
            <h2 id="profile-name">{user.name}</h2>
            <p>{user.quartermaster ? "Quartermaster" : "Member"}</p>
          </div>
        </div>

        <dl className="profile-details">
          <div>
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </div>
          <div>
            <dt>Member ID</dt>
            <dd>{user.id}</dd>
          </div>
          <div>
            <dt>Training</dt>
            <dd>{user.trained ? "Trained" : "Not trained"}</dd>
          </div>
          <div>
            <dt>Account role</dt>
            <dd>{user.quartermaster ? "Quartermaster" : "Member"}</dd>
          </div>
        </dl>
      </section>
    </main>
  );
}

export default ProfilePage;
