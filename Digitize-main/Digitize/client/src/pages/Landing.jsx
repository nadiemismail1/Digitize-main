import { Link } from 'react-router-dom'

export default function Landing() {
  const highlights = [
    { title: 'Plan & publish', body: 'Create workshops, conferences, trips, and campus events in minutes with role-based controls.' },
    { title: 'Engage & reward', body: 'Poll students, gather feedback, and run loyalty programs for vendors and attendees.' },
    { title: 'Track & optimize', body: 'Real-time registrations, attendance, and reports for every department and vendor.' }
  ]

  const stats = [
    { label: 'Events hosted', value: '2,300+' },
    { label: 'Active attendees', value: '18,000+' },
    { label: 'Vendors onboarded', value: '320+' }
  ]

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(59,130,246,0.18),transparent_40%),radial-gradient(circle_at_80%_0%,rgba(168,85,247,0.18),transparent_35%),radial-gradient(circle_at_50%_80%,rgba(34,197,94,0.14),transparent_35%)] pointer-events-none" />
      <div className="relative">
        <header className="container mx-auto px-6 py-6 flex items-center justify-between">
          <Link to="/" className="text-xl font-semibold tracking-tight">Campus Events</Link>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn btn-primary px-6">
              Sign In
            </Link>
          </div>
        </header>

        <main className="container mx-auto px-6 pb-16 pt-8 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs uppercase tracking-[0.25em] text-white/70">Campus-wide platform</div>
            <div>
              <h1 className="text-4xl sm:text-5xl font-bold leading-tight">Plan. Engage. Elevate every campus event.</h1>
              <p className="mt-4 text-lg text-white/80 max-w-2xl">
                A unified workspace for students, staff, faculty, vendors, and the events office to discover, manage, and grow memorable campus experiences.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/register" className="btn btn-primary px-8 py-3 text-lg shadow-lg shadow-blue-900/20">
                Create Account
              </Link>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 shadow-2xl backdrop-blur">
            <div className="flex justify-between items-center mb-5">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-white/60">Live Snapshot</p>
                <p className="text-lg font-semibold">Professor Dashboard</p>
              </div>
              <span className="text-sm bg-[#0b1224]/20 text-[#0b1224] px-3 py-1 rounded-full border border-[#0b1224]/40">On schedule</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-blue-500/10 border border-blue-500/30 p-4">
                <p className="text-sm text-white/70">Workshop Management</p>
                <p className="text-2xl font-semibold mt-2">12 active</p>
                <p className="text-xs text-white/60 mt-1">Create & review requests</p>
              </div>
              <div className="rounded-xl bg-purple-500/10 border border-purple-500/30 p-4">
                <p className="text-sm text-white/70">Conference Management</p>
                <p className="text-2xl font-semibold mt-2">7 live</p>
                <p className="text-xs text-white/60 mt-1">Track submissions</p>
              </div>
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4">
                <p className="text-sm text-white/70">Event Engagement</p>
                <p className="text-2xl font-semibold mt-2">94%</p>
                <p className="text-xs text-white/60 mt-1">Positive feedback</p>
              </div>
            </div>
            <div className="mt-6 rounded-xl bg-white/5 border border-white/10 p-4">
              <p className="text-sm text-white/70 mb-2">What’s included</p>
              <div className="flex flex-wrap gap-2 text-xs text-white/80">
                {['Multi-role access', 'Payments & loyalty', 'Notifications', 'Reports', 'Vendor tools', 'Feedback'].map(item => (
                  <span key={item} className="px-3 py-1 rounded-full bg-white/10 border border-white/15">{item}</span>
                ))}
              </div>
            </div>
          </div>
        </main>

        <section className="container mx-auto px-6 pb-16">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur shadow-xl">
            <div className="grid md:grid-cols-3 gap-6">
              {highlights.map(item => (
                <div key={item.title} className="p-4 rounded-xl border border-white/10 bg-white/5">
                  <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-white/70 leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div >
    </div >
  )
}
