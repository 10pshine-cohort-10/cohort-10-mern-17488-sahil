import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [error, setError] = useState('');

  async function handleLogout() {
    setError('');
    try {
      await logout();
      navigate('/login');
    } catch {
      setError('Unable to log out. Please try again.');
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Notes</h1>
          {user && (
            <p className="mt-1 text-sm text-gray-600">
              Signed in as {user.email}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="rounded border border-gray-300 px-4 py-2 text-sm"
        >
          Log out
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export default DashboardPage;
