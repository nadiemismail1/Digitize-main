import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import NotificationBell from "./NotificationBell.jsx";

// FIX: This component MUST accept and render the 'children' prop
// because the App.jsx structure is using the old (pre-v6) way of passing components.
export default function EventsOfficeLayout({ children }) {
  const location = useLocation();
  const path = location.pathname;
  const { logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-64 bg-[#0b1224] text-white h-screen sticky top-0 flex flex-col shadow-2xl overflow-hidden">
        <div className="px-5 py-6 border-b border-white/10">
          <p className="text-xs uppercase tracking-[0.2em] text-white/60 mb-2">Menu</p>
          <h2 className="text-xl font-semibold leading-tight">Events Office</h2>
        </div>
        <nav className="flex-1 px-4 py-5 space-y-1 overflow-y-auto">
          <Link to="/events-office" className={`block px-4 py-2.5 rounded-lg border transition-all ${path === "/events-office" ? "bg-white/10 border-white/10 text-white shadow-sm" : "border-transparent text-slate-200 hover:bg-white/5 hover:text-white"}`}>
            Dashboard
          </Link>
          <Link to="/events-office/bazaars" className={`block px-4 py-2.5 rounded-lg border transition-all ${path.includes("/bazaars") ? "bg-white/10 border-white/10 text-white shadow-sm" : "border-transparent text-slate-200 hover:bg-white/5 hover:text-white"}`}>
            Manage Bazaars
          </Link>
          <Link to="/events-office/create-bazaar" className={`block px-4 py-2.5 rounded-lg border transition-all ${path.includes("/create-bazaar") ? "bg-white/10 border-white/10 text-white shadow-sm" : "border-transparent text-slate-200 hover:bg-white/5 hover:text-white"}`}>
            Create Bazaar
          </Link>
          <Link to="/events-office/trips" className={`block px-4 py-2.5 rounded-lg border transition-all ${path.includes("/trips") ? "bg-white/10 border-white/10 text-white shadow-sm" : "border-transparent text-slate-200 hover:bg-white/5 hover:text-white"}`}>
            Manage Trips
          </Link>
          <Link to="/events-office/create-trip" className={`block px-4 py-2.5 rounded-lg border transition-all ${path.includes("/create-trip") ? "bg-white/10 border-white/10 text-white shadow-sm" : "border-transparent text-slate-200 hover:bg-white/5 hover:text-white"}`}>
            Create Trip
          </Link>
          <Link to="/events-office/workshops" className={`block px-4 py-2.5 rounded-lg border transition-all ${path.includes("/workshops") ? "bg-white/10 border-white/10 text-white shadow-sm" : "border-transparent text-slate-200 hover:bg-white/5 hover:text-white"}`}>
            Manage Workshops
          </Link>
          <Link to="/events-office/create-workshop" className={`block px-4 py-2.5 rounded-lg border transition-all ${path.includes("/create-workshop") ? "bg-white/10 border-white/10 text-white shadow-sm" : "border-transparent text-slate-200 hover:bg-white/5 hover:text-white"}`}>
            Create Workshop
          </Link>
          <Link to="/events-office/pending-workshops" className={`block px-4 py-2.5 rounded-lg border transition-all ${path.includes("/pending-workshops") ? "bg-white/10 border-white/10 text-white shadow-sm" : "border-transparent text-slate-200 hover:bg-white/5 hover:text-white"}`}>
            Pending Workshops
          </Link>
          <Link to="/events-office/workshop-edit-requests" className={`block px-4 py-2.5 rounded-lg border transition-all ${path.includes("/workshop-edit-requests") ? "bg-white/10 border-white/10 text-white shadow-sm" : "border-transparent text-slate-200 hover:bg-white/5 hover:text-white"}`}>
            Workshop Edit Requests
          </Link>
          <Link to="/events-office/search-events" className={`block px-4 py-2.5 rounded-lg border transition-all ${path.includes("/search-events") ? "bg-white/10 border-white/10 text-white shadow-sm" : "border-transparent text-slate-200 hover:bg-white/5 hover:text-white"}`}>
            Search Events
          </Link>
          <Link to="/events-office/vendor-polls" className={`block px-4 py-2.5 rounded-lg border transition-all ${path.includes("/vendor-polls") ? "bg-white/10 border-white/10 text-white shadow-sm" : "border-transparent text-slate-200 hover:bg-white/5 hover:text-white"}`}>
            Vendor Polls
          </Link>
          <Link to="/events-office/vendor-requests-manager" className={`block px-4 py-2.5 rounded-lg border transition-all ${path.includes("/vendor-requests-manager") ? "bg-white/10 border-white/10 text-white shadow-sm" : "border-transparent text-slate-200 hover:bg-white/5 hover:text-white"}`}>
            Vendor Requests
          </Link>
          <Link to="/events-office/vendor-access" className={`block px-4 py-2.5 rounded-lg border transition-all ${path.includes("/vendor-access") ? "bg-white/10 border-white/10 text-white shadow-sm" : "border-transparent text-slate-200 hover:bg-white/5 hover:text-white"}`}>
            Vendor Access
          </Link>
          <Link to="/events-office/loyalty-partners" className={`block px-4 py-2.5 rounded-lg border transition-all ${path.includes("/loyalty-partners") ? "bg-white/10 border-white/10 text-white shadow-sm" : "border-transparent text-slate-200 hover:bg-white/5 hover:text-white"}`}>
            Loyalty Partners
          </Link>
          <Link to="/events-office/loyalty-requests" className={`block px-4 py-2.5 rounded-lg border transition-all ${path.includes("/loyalty-requests") ? "bg-white/10 border-white/10 text-white shadow-sm" : "border-transparent text-slate-200 hover:bg-white/5 hover:text-white"}`}>
            Loyalty Requests
          </Link>
          <Link to="/events-office/reports" className={`block px-4 py-2.5 rounded-lg border transition-all ${path.includes("/reports") ? "bg-white/10 border-white/10 text-white shadow-sm" : "border-transparent text-slate-200 hover:bg-white/5 hover:text-white"}`}>
            Reports
          </Link>
        </nav>
        <div className="p-4 border-t border-white/10">
          <button onClick={logout} className="w-full px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/10">
            Logout
          </button>
        </div>
      </aside>
      <main className="flex-1 flex flex-col overflow-y-auto">
        <div className="p-4 border-b bg-white flex justify-end items-center gap-4">
          <NotificationBell />
        </div>
        <div className="flex-1 p-8 overflow-y-auto">
          {/* FIX: Render the children prop instead of <Outlet /> */}
          {children}
        </div>
      </main>
    </div>
  );
}
