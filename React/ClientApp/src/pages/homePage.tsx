import { useAuthContext } from "../context/authContext";
import MyLoansCard from "../components/home/myLoansCard";
import "./homePage.css";

function HomePage() {
    const { user } = useAuthContext();
    const today = new Date().toLocaleDateString("eng-GB", { weekday: "long", day: "numeric", month: "long"});

    return (
        <main className="home-page">
            <header className="home-header">
                <p className="home-eyebrow">Hollowmere &middot; {today}</p>
                <h1>Welcome back, {user?.name}</h1>
                <p className="home-intro">A new day at the guild. Here is what awaits you.</p>
            </header>

            <div className="home-columns">
                <div className="home-column">
                    <MyLoansCard />
                </div>
                <div className="home-column">
                    {/* Placeholder for future content */}
                </div>
            </div>
        </main>
    )
}
export default HomePage;