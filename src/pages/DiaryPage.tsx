import { Link } from 'react-router-dom'

function DiaryPage() {
  return (
    <main className="min-h-screen bg-white px-4 py-16 text-lg text-slate-900 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-4xl font-bold tracking-tight">Your diary</h1>
        <p className="mt-6 text-xl leading-relaxed">
          The diary is coming soon.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex min-h-14 items-center rounded-lg bg-blue-800 px-8 text-xl font-semibold text-white hover:bg-blue-900 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-blue-800"
        >
          Back to home
        </Link>
      </div>
    </main>
  )
}

export default DiaryPage
