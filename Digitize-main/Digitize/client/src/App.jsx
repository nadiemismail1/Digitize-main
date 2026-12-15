import { Routes, Route, Link, Navigate, useNavigate, useLocation } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Landing from './pages/Landing.jsx'
import AdminLogin from './pages/AdminLogin.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import EventsOfficeLogin from './pages/EventsOfficeLogin.jsx'
import EventsOfficeDashboard from './pages/EventsOfficeDashboard.jsx'
import StudentDashboard from './pages/StudentDashboard.jsx'
import StaffDashboard from './pages/StaffDashboard.jsx'
import TADashboard from './pages/TADashboard.jsx'
import ProfessorDashboard from './pages/ProfessorDashboard.jsx'
import VendorDashboard from './pages/VendorDashboard.jsx'
import VendorPendingApproval from './pages/VendorPendingApproval.jsx'
import SearchEvents from './pages/SearchEvents.jsx'
import EventDetails from './pages/EventDetails.jsx'
import StudentCourts from './pages/StudentCourts.jsx'
import StudyRooms from './pages/StudyRooms.jsx'
import MyRegistrations from './pages/MyRegistrations.jsx'
import AdminUsers from './pages/admin/AdminUsers.jsx'
import { useAuth } from './hooks/useAuth.js'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import AdminRoute from './components/AdminRoute.jsx'
import EventsOfficeRoute from './components/EventsOfficeRoute.jsx'
import AdminLayout from './components/AdminLayout.jsx'
import EventsOfficeLayout from './components/EventsOfficeLayout.jsx'
import NotificationBell from './components/NotificationBell.jsx'
import RoleLayout from './components/RoleLayout.jsx'

// --- NEW IMPORTS FOR EVENT OFFICE (Bazaars and Trips) ---
import BazaarsList from './pages/BazaarsList.jsx';
import CreateBazaar from './pages/CreateBazaar.jsx';
import EditBazaar from './pages/EditBazaar.jsx';
import TripsList from './pages/TripsList.jsx';
import CreateTrip from './pages/CreateTrip.jsx';
import EditTrip from './pages/EditTrip.jsx';
import EventsOfficeVendorAccess from './pages/EventsOfficeVendorAccess.jsx';
import VendorDocuments from './pages/VendorDocuments.jsx';

// --- NEW IMPORTS FOR WORKSHOP MANAGEMENT ---
import CreateWorkshop from './components/CreateWorkshop.jsx';
import EditWorkshop from './components/EditWorkshop.jsx';
import WorkshopsList from './pages/WorkshopsList.jsx';
import WorkshopsManagement from './pages/WorkshopsManagement.jsx';
import PendingWorkshops from './pages/PendingWorkshops.jsx';
import EventsOfficeWorkshopEditRequests from './pages/EventsOfficeWorkshopEditRequests.jsx';
import EventFeedbackViewer from './pages/EventFeedbackViewer.jsx';
import PaymentSuccess from './pages/PaymentSuccess.jsx';
import Reports from './pages/Reports.jsx';
import EventsOfficeVendorDocuments from './pages/EventsOfficeVendorDocuments.jsx';
import EventsOfficeVolunteerManager from './pages/events-office/EventsOfficeVolunteerManager.jsx'
import ProposeWorkshop from './pages/ProposeWorkshop.jsx'
import AdminWorkshopProposals from './pages/admin/AdminWorkshopProposals.jsx';

// --- NEW IMPORTS FOR CONFERENCE MANAGEMENT ---
import CreateConference from './components/CreateConference.jsx';
import EditConference from './components/EditConference.jsx';
import ConferencesList from './pages/ConferencesList.jsx';
import ConferencesManagement from './pages/ConferencesManagement.jsx';

// --- NEW IMPORTS FOR ALL EVENTS MANAGEMENT ---
import AllEventsManagement from './pages/AllEventsManagement.jsx';

// --- NEW IMPORTS FOR VENDOR FUNCTIONALITY ---
import VendorBazaarApplication from './pages/VendorBazaarApplication.jsx';
import VendorBoothApplication from './pages/VendorBoothApplication.jsx';
import VendorParticipationDashboard from './pages/VendorParticipationDashboard.jsx';
import VendorRequestsDashboard from './pages/VendorRequestsDashboard.jsx';
import VendorRequestsManager from './pages/admin/VendorRequestsManager.jsx';
import VendorPendingRequests from './pages/VendorPendingRequests.jsx';
import VendorLoyaltyProgram from './pages/VendorLoyaltyProgram.jsx';
import VendorPolls from './pages/VendorPolls.jsx';
import EventsOfficeVendorPolls from './pages/EventsOfficeVendorPolls.jsx';
import GymSchedule from './pages/GymSchedule.jsx';
import CreateGymSession from './pages/CreateGymSession.jsx';
import ProfessorWorkshopEditRequests from './pages/ProfessorWorkshopEditRequests.jsx';
import ProfessorWorkshopParticipants from './pages/ProfessorWorkshopParticipants.jsx';
import AdminEventFeedbackModeration from './pages/admin/AdminEventFeedbackModeration.jsx';
import FavoriteEvents from './pages/FavoriteEvents.jsx';
import LoyaltyPartners from './pages/LoyaltyPartners.jsx';
import LoyaltyRequests from './pages/LoyaltyRequests.jsx';
import VolunteerOpportunities from './pages/VolunteerOpportunities.jsx';
import MyVolunteerApplications from './pages/MyVolunteerApplications.jsx';
import AdminVolunteerManager from './pages/admin/AdminVolunteerManager.jsx';
import AdminMarketplaceModeration from './pages/admin/AdminMarketplaceModeration.jsx';
import StudentMarketplace from './pages/StudentMarketplace.jsx';


export default function App() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const pathname = location.pathname

  const isAuthPage = pathname === '/login' || pathname === '/register' || pathname === '/admin/login' || pathname === '/events-office/login'
  const isAdminPage = pathname.startsWith('/admin') && pathname !== '/admin/login'

  // NEW: Define all paths that use the Events Office Layout
  const eventOfficePaths = [
    '/events-office',
    '/events-office/bazaars',
    '/events-office/create-bazaar',
    '/events-office/trips',
    '/events-office/create-trip',
    '/events-office/workshops',
    '/events-office/create-workshop',
    '/events-office/pending-workshops',
    '/events-office/workshop-edit-requests',
    '/events-office/conferences',
    '/events-office/create-conference',
    '/events-office/all-events',
    '/events-office/search-events',
    '/events-office/vendor-polls',
    '/events-office/vendor-access',
    '/events-office/vendor-documents',
    '/events-office/feedback',
    '/events-office/loyalty-partners',
    '/events-office/loyalty-requests'
    // Use startsWith for dynamic paths like /events-office/edit-bazaar/:id
  ];
  const isEventsOfficePage = eventOfficePaths.some(path => pathname.startsWith(path));
  const canAccessFavorites = ['student', 'staff', 'ta', 'professor'].includes(user?.role);
  const shouldUseRoleLayout = user && user.role !== 'admin' && user.role !== 'eventOffice'
  const wrapWithRoleLayout = (component) => shouldUseRoleLayout ? <RoleLayout>{component}</RoleLayout> : component
  const AuthLayout = ({ children }) => (
    <div className="min-h-screen bg-gray-950 text-white relative flex flex-col">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(59,130,246,0.2),transparent_35%),radial-gradient(circle_at_80%_0%,rgba(168,85,247,0.18),transparent_30%),radial-gradient(circle_at_50%_80%,rgba(34,197,94,0.12),transparent_35%)] pointer-events-none" />
      <header className="relative border-b border-white/10 bg-white/5 backdrop-blur">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-lg font-semibold text-white">Campus Events</Link>
          <div className="flex items-center gap-2">
            <Link to="/login" className={`px-3 py-2 rounded-md text-sm border ${pathname === '/login' ? 'bg-white text-gray-900 border-white' : 'border-white/20 text-white hover:bg-white/10'}`}>Login</Link>
            <Link to="/register" className={`px-3 py-2 rounded-md text-sm border ${pathname === '/register' ? 'bg-blue-500 border-blue-400 text-white' : 'border-white/20 text-white hover:bg-white/10'}`}>Register</Link>
          </div>
        </div>
      </header>
      <main className="relative flex-1 flex items-center justify-center p-6">
        {children}
      </main>
    </div>
  )

  // Don't show top navigation for admin or events office pages (except login pages)
  if (isAdminPage || isEventsOfficePage) {
    return (
      <Routes>
        <Route path="/admin" element={<AdminRoute><AdminLayout><AdminDashboard /></AdminLayout></AdminRoute>} />
        <Route path="/admin/users" element={<AdminRoute><AdminLayout><AdminUsers /></AdminLayout></AdminRoute>} />
        <Route path="/admin/reports" element={<AdminRoute><AdminLayout><Reports /></AdminLayout></AdminRoute>} />
        <Route path="/admin/vendor-requests" element={<AdminRoute><AdminLayout><VendorRequestsDashboard /></AdminLayout></AdminRoute>} />
        <Route path="/admin/vendor-requests-manager" element={<AdminRoute><AdminLayout><VendorRequestsManager /></AdminLayout></AdminRoute>} />
        <Route path="/admin/loyalty-partners" element={<AdminRoute><AdminLayout><LoyaltyPartners /></AdminLayout></AdminRoute>} />
        <Route path="/admin/gym-schedule" element={<AdminRoute><AdminLayout><GymSchedule /></AdminLayout></AdminRoute>} />
        <Route path="/admin/loyalty-requests" element={<AdminRoute><AdminLayout><LoyaltyRequests /></AdminLayout></AdminRoute>} />
        <Route path="/admin/marketplace" element={<AdminRoute><AdminLayout><AdminMarketplaceModeration /></AdminLayout></AdminRoute>} />
        <Route path="/admin/feedback" element={<AdminRoute><AdminLayout><AdminEventFeedbackModeration /></AdminLayout></AdminRoute>} />
        <Route path="/admin/vendor-documents" element={<AdminRoute><AdminLayout><EventsOfficeVendorDocuments /></AdminLayout></AdminRoute>} />
        <Route path="/admin/volunteers" element={<AdminRoute><AdminLayout><AdminVolunteerManager /></AdminLayout></AdminRoute>} />
        <Route path="/admin/workshop-proposals" element={<AdminRoute><AdminLayout><AdminWorkshopProposals /></AdminLayout></AdminRoute>} />

        {/*           MERGED EVENT OFFICE ROUTES INTO THE OLD STRUCTURE
          Note: We must define a separate <Route> for every single path, 
          including dynamic paths like edit-bazaar/:id, since the old structure 
          doesn't use nested routing with <Outlet>.
        */}
        <Route path="/events-office" element={<EventsOfficeRoute><EventsOfficeLayout><EventsOfficeDashboard /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/bazaars" element={<EventsOfficeRoute><EventsOfficeLayout><BazaarsList /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/create-bazaar" element={<EventsOfficeRoute><EventsOfficeLayout><CreateBazaar /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/edit-bazaar/:id" element={<EventsOfficeRoute><EventsOfficeLayout><EditBazaar /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/trips" element={<EventsOfficeRoute><EventsOfficeLayout><TripsList /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/create-trip" element={<EventsOfficeRoute><EventsOfficeLayout><CreateTrip /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/edit-trip/:id" element={<EventsOfficeRoute><EventsOfficeLayout><EditTrip /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/workshops" element={<EventsOfficeRoute><EventsOfficeLayout><WorkshopsManagement /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/create-workshop" element={<EventsOfficeRoute><EventsOfficeLayout><CreateWorkshop /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/edit-workshop/:id" element={<EventsOfficeRoute><EventsOfficeLayout><EditWorkshop /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/pending-workshops" element={<EventsOfficeRoute><EventsOfficeLayout><PendingWorkshops /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/workshop-edit-requests" element={<EventsOfficeRoute><EventsOfficeLayout><EventsOfficeWorkshopEditRequests /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/conferences" element={<EventsOfficeRoute><EventsOfficeLayout><ConferencesManagement /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/create-conference" element={<EventsOfficeRoute><EventsOfficeLayout><CreateConference /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/edit-conference/:id" element={<EventsOfficeRoute><EventsOfficeLayout><EditConference /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/all-events" element={<EventsOfficeRoute><EventsOfficeLayout><AllEventsManagement /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/search-events" element={<EventsOfficeRoute><EventsOfficeLayout><SearchEvents /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/create-gym-session" element={<EventsOfficeRoute><EventsOfficeLayout><CreateGymSession /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/vendor-polls" element={<EventsOfficeRoute><EventsOfficeLayout><EventsOfficeVendorPolls /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/vendor-access" element={<EventsOfficeRoute><EventsOfficeLayout><EventsOfficeVendorAccess /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/vendor-documents" element={<EventsOfficeRoute><EventsOfficeLayout><EventsOfficeVendorDocuments /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/vendor-requests-manager" element={<EventsOfficeRoute><EventsOfficeLayout><VendorRequestsManager /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/reports" element={<EventsOfficeRoute><EventsOfficeLayout><Reports /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/loyalty-partners" element={<EventsOfficeRoute><EventsOfficeLayout><LoyaltyPartners /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/loyalty-requests" element={<EventsOfficeRoute><EventsOfficeLayout><LoyaltyRequests /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/feedback" element={<EventsOfficeRoute><EventsOfficeLayout><EventFeedbackViewer /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/volunteers" element={<EventsOfficeRoute><EventsOfficeLayout><EventsOfficeVolunteerManager /></EventsOfficeLayout></EventsOfficeRoute>} />
        <Route path="/events-office/login" element={<EventsOfficeLogin />} />

        <Route path="*" element={<div>Not Found</div>} />
      </Routes>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<AuthLayout><Login /></AuthLayout>} />
        <Route path="/register" element={<AuthLayout><Register /></AuthLayout>} />
        {/* The search-events route is complex in the old code, keeping it as is */}
        <Route path="/search-events" element={
          <ProtectedRoute>
            {user?.role === 'admin' ? (
              <AdminRoute><AdminLayout><SearchEvents /></AdminLayout></AdminRoute>
            ) : user?.role === 'eventOffice' ? (
              <EventsOfficeRoute><EventsOfficeLayout><SearchEvents /></EventsOfficeLayout></EventsOfficeRoute>
            ) : (
              wrapWithRoleLayout(<SearchEvents />)
            )}
          </ProtectedRoute>
        } />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/my-registrations" element={<ProtectedRoute>{wrapWithRoleLayout(<MyRegistrations />)}</ProtectedRoute>} />
        <Route path="/favorites" element={
          <ProtectedRoute>
            {canAccessFavorites ? wrapWithRoleLayout(<FavoriteEvents />) : <Navigate to="/search-events" replace />}
          </ProtectedRoute>
        } />
        <Route path="/events-office/login" element={<EventsOfficeLogin />} />
        <Route path="/dashboard/student" element={<ProtectedRoute>{wrapWithRoleLayout(<StudentDashboard />)}</ProtectedRoute>} />
        <Route path="/courts" element={<ProtectedRoute>{wrapWithRoleLayout(<StudentCourts />)}</ProtectedRoute>} />
        <Route path="/study-rooms" element={<ProtectedRoute>{wrapWithRoleLayout(<StudyRooms />)}</ProtectedRoute>} />
        <Route path="/marketplace" element={<ProtectedRoute>{wrapWithRoleLayout(<StudentMarketplace />)}</ProtectedRoute>} />
        <Route path="/volunteer-opportunities" element={<ProtectedRoute>{wrapWithRoleLayout(<VolunteerOpportunities />)}</ProtectedRoute>} />
        <Route path="/volunteer-opportunities" element={<ProtectedRoute>{wrapWithRoleLayout(<VolunteerOpportunities />)}</ProtectedRoute>} />
        <Route path="/my-volunteer-applications" element={<ProtectedRoute>{wrapWithRoleLayout(<MyVolunteerApplications />)}</ProtectedRoute>} />
        <Route path="/propose-workshop" element={<ProtectedRoute>{wrapWithRoleLayout(<ProposeWorkshop />)}</ProtectedRoute>} />
        <Route path="/admin/workshop-proposals" element={<AdminRoute><AdminLayout><AdminWorkshopProposals /></AdminLayout></AdminRoute>} />
        <Route path="/dashboard/staff" element={<ProtectedRoute>{wrapWithRoleLayout(<StaffDashboard />)}</ProtectedRoute>} />
        <Route path="/dashboard/ta" element={<ProtectedRoute>{wrapWithRoleLayout(<TADashboard />)}</ProtectedRoute>} />
        <Route path="/dashboard/professor" element={<ProtectedRoute>{wrapWithRoleLayout(<ProfessorDashboard />)}</ProtectedRoute>} />
        <Route path="/dashboard/professor/workshops" element={<ProtectedRoute>{wrapWithRoleLayout(<WorkshopsList />)}</ProtectedRoute>} />
        <Route path="/dashboard/professor/create-workshop" element={<ProtectedRoute>{wrapWithRoleLayout(<CreateWorkshop />)}</ProtectedRoute>} />
        <Route path="/dashboard/professor/edit-workshop/:id" element={<ProtectedRoute>{wrapWithRoleLayout(<EditWorkshop />)}</ProtectedRoute>} />
        <Route path="/dashboard/professor/workshop-edit-requests" element={<ProtectedRoute>{wrapWithRoleLayout(<ProfessorWorkshopEditRequests />)}</ProtectedRoute>} />
        <Route path="/dashboard/professor/workshops/:id/participants" element={<ProtectedRoute>{wrapWithRoleLayout(<ProfessorWorkshopParticipants />)}</ProtectedRoute>} />
        <Route path="/dashboard/professor/conferences" element={<ProtectedRoute>{wrapWithRoleLayout(<ConferencesList />)}</ProtectedRoute>} />
        <Route path="/dashboard/professor/create-conference" element={<ProtectedRoute>{wrapWithRoleLayout(<CreateConference />)}</ProtectedRoute>} />
        <Route path="/dashboard/professor/edit-conference/:id" element={<ProtectedRoute>{wrapWithRoleLayout(<EditConference />)}</ProtectedRoute>} />
        <Route path="/dashboard/vendor" element={<ProtectedRoute>{wrapWithRoleLayout(<VendorDashboard />)}</ProtectedRoute>} />
        <Route path="/vendor-pending-approval" element={<VendorPendingApproval />} />

        {/* Vendor-specific routes */}
        <Route path="/bazaars" element={<ProtectedRoute>{wrapWithRoleLayout(<BazaarsList />)}</ProtectedRoute>} />
        <Route path="/bazaar-application/:id" element={<ProtectedRoute>{wrapWithRoleLayout(<VendorBazaarApplication />)}</ProtectedRoute>} />
        <Route path="/vendor-booth-application" element={<ProtectedRoute>{wrapWithRoleLayout(<VendorBoothApplication />)}</ProtectedRoute>} />
        <Route path="/vendor/participations" element={<ProtectedRoute>{wrapWithRoleLayout(<VendorParticipationDashboard />)}</ProtectedRoute>} />
        <Route path="/vendor-requests" element={<ProtectedRoute>{wrapWithRoleLayout(<VendorPendingRequests />)}</ProtectedRoute>} />
        <Route path="/vendor/loyalty-program" element={<ProtectedRoute>{wrapWithRoleLayout(<VendorLoyaltyProgram />)}</ProtectedRoute>} />
        <Route path="/vendor-polls" element={
          <ProtectedRoute>
            {['student', 'staff', 'ta', 'professor'].includes(user?.role) ? wrapWithRoleLayout(<VendorPolls />) : <Navigate to="/search-events" replace />}
          </ProtectedRoute>
        } />
        <Route path="/gym-schedule" element={<ProtectedRoute>{wrapWithRoleLayout(<GymSchedule />)}</ProtectedRoute>} />
        <Route path="/loyalty-partners" element={<ProtectedRoute>{wrapWithRoleLayout(<LoyaltyPartners />)}</ProtectedRoute>} />
        <Route path="/events/:eventId" element={<ProtectedRoute>{wrapWithRoleLayout(<EventDetails />)}</ProtectedRoute>} />
        <Route path="/payment-success" element={<ProtectedRoute>{wrapWithRoleLayout(<PaymentSuccess />)}</ProtectedRoute>} />
        <Route path="/feedback" element={<ProtectedRoute>{wrapWithRoleLayout(<EventFeedbackViewer />)}</ProtectedRoute>} />
        <Route path="*" element={<div>Not Found</div>} />
      </Routes>
    </div>
  )
}
