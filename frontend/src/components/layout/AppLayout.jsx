import { Link, Outlet } from 'react-router-dom';

function AppLayout() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link to="/" className="text-xl font-bold text-blue-600">
            Notes App
          </Link>

          <div className="flex items-center gap-4">
            <Link to="/login" className="hover:text-blue-600">
              Log in
            </Link>
            <Link to="/register" className="hover:text-blue-600">
              Sign up
            </Link>
            <Link to="/dashboard" className="hover:text-blue-600">
              Dashboard
            </Link>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
