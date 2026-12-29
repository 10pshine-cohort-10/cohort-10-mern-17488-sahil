import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-3xl font-bold">My Notes</h1>
        {user && <p className="mt-1 text-sm text-gray-600">Signed in as {user.email}</p>}
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="rounded border border-gray-300 px-4 py-2 text-sm"
      >
        Log out
      </button>
    </div>
  );
}

export default DashboardPage;
