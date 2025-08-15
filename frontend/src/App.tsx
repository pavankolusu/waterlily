import { Outlet, Link } from 'react-router-dom'

export default function App() {
  return (
    <div className="max-w-2xl mx-auto p-6">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Waterlily Survey</h1>
        <nav className="text-sm">
          <Link to="/" className="underline">Survey</Link>
        </nav>
      </header>
      <Outlet />
      <footer className="mt-10 text-xs text-gray-500">
        Built with React + Tailwind • Demo only
      </footer>
    </div>
  )
}
