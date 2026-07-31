export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-6 bg-gradient-to-b from-zinc-900 to-zinc-950">
      <div className="max-w-md p-8 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-xl space-y-6">
        <div className="inline-flex items-center justify-center p-3 bg-cat-yellow text-cat-black font-extrabold text-2xl rounded-lg tracking-wider">
          CAT
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Smart Rental Platform</h1>
        <p className="text-zinc-400 text-sm">
          Welcome to the AI-Powered Construction Equipment Rental & Real-Time Tracking Platform. Setup in progress...
        </p>
        <div className="flex flex-col gap-3">
          <a
            href="/login"
            className="w-full py-3 px-4 bg-cat-yellow hover:bg-cat-yellow-hover text-cat-black font-semibold rounded-lg transition-colors text-sm shadow-md shadow-cat-yellow/10"
          >
            Access Portal
          </a>
        </div>
      </div>
    </div>
  )
}
