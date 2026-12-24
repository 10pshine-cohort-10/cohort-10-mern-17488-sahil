import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <section>
      <h1 className="text-3xl font-bold">404 - Page Not Found</h1>

      <p className="mt-2 text-slate-500">The requested page does not exist.</p>

      <Link to="/" className="mt-4 inline-block text-blue-600 hover:underline">
        Return to home
      </Link>
    </section>
  );
}

export default NotFoundPage;
