import { useEffect, useState } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import WhatsAppButton from "../components/WhatsAppButton";

const NAV_BY_ROLE = {
  super_admin: [
    { to: "/dashboard", label: "Overview", icon: "fa-chart-line", end: true },
    { to: "/dashboard/schools", label: "Schools", icon: "fa-school" },
    { to: "/dashboard/affiliate", label: "Affiliate", icon: "fa-gift" },
    { to: "/dashboard/system-announcements", label: "System Emails", icon: "fa-bullhorn" },
  ],
  proprietor: [
    { to: "/dashboard", label: "Overview", icon: "fa-chart-line", end: true },
    { to: "/dashboard/students", label: "Pupils", icon: "fa-user-graduate" },
    { to: "/dashboard/classes", label: "Classes", icon: "fa-chalkboard" },
    { to: "/dashboard/subjects", label: "Subjects", icon: "fa-book-open" },
    { to: "/dashboard/attendance", label: "Attendance", icon: "fa-calendar-check" },
    { to: "/dashboard/results", label: "Results", icon: "fa-award" },
    { to: "/dashboard/fees", label: "Fees", icon: "fa-naira-sign" },
    { to: "/dashboard/homework", label: "Homework", icon: "fa-book" },
    { to: "/dashboard/announcements", label: "Announcements", icon: "fa-bullhorn" },
    { to: "/dashboard/chat", label: "Chat", icon: "fa-comments" },
    { to: "/dashboard/messages", label: "Messages", icon: "fa-envelope" },
    { to: "/dashboard/link-requests", label: "Link Requests", icon: "fa-link" },
    { to: "/dashboard/timetable", label: "Timetable", icon: "fa-calendar-alt" },
    { to: "/dashboard/exams", label: "Exam Registration", icon: "fa-file-signature" },
    { to: "/dashboard/affiliate", label: "Affiliate", icon: "fa-gift" },
  ],
  admin: [
    { to: "/dashboard", label: "Overview", icon: "fa-chart-line", end: true },
    { to: "/dashboard/students", label: "Pupils", icon: "fa-user-graduate" },
    { to: "/dashboard/classes", label: "Classes", icon: "fa-chalkboard" },
    { to: "/dashboard/subjects", label: "Subjects", icon: "fa-book-open" },
    { to: "/dashboard/attendance", label: "Attendance", icon: "fa-calendar-check" },
    { to: "/dashboard/results", label: "Results", icon: "fa-award" },
    { to: "/dashboard/fees", label: "Fees", icon: "fa-naira-sign" },
    { to: "/dashboard/homework", label: "Homework", icon: "fa-book" },
    { to: "/dashboard/announcements", label: "Announcements", icon: "fa-bullhorn" },
    { to: "/dashboard/chat", label: "Chat", icon: "fa-comments" },
    { to: "/dashboard/messages", label: "Messages", icon: "fa-envelope" },
    { to: "/dashboard/link-requests", label: "Link Requests", icon: "fa-link" },
    { to: "/dashboard/timetable", label: "Timetable", icon: "fa-calendar-alt" },
    { to: "/dashboard/exams", label: "Exam Registration", icon: "fa-file-signature" },
    { to: "/dashboard/affiliate", label: "Affiliate", icon: "fa-gift" },
  ],
  teacher: [
    { to: "/dashboard", label: "Overview", icon: "fa-chart-line", end: true },
    { to: "/dashboard/students", label: "My Pupils", icon: "fa-user-graduate" },
    { to: "/dashboard/attendance", label: "Attendance", icon: "fa-calendar-check" },
    { to: "/dashboard/results", label: "Results", icon: "fa-award" },
    { to: "/dashboard/homework", label: "Homework", icon: "fa-book" },
    { to: "/dashboard/chat", label: "Chat", icon: "fa-comments" },
    { to: "/dashboard/messages", label: "Messages", icon: "fa-envelope" },
    { to: "/dashboard/announcements/view", label: "Announcements", icon: "fa-bullhorn" },
    { to: "/dashboard/affiliate", label: "Affiliate", icon: "fa-gift" },
  ],
  parent: [
    { to: "/dashboard", label: "Overview", icon: "fa-chart-line", end: true },
    { to: "/dashboard/children/attendance", label: "Attendance", icon: "fa-calendar-check" },
    { to: "/dashboard/results/children", label: "Results", icon: "fa-award" },
    { to: "/dashboard/fees/children", label: "Fees", icon: "fa-naira-sign" },
    { to: "/dashboard/homework/view", label: "Homework", icon: "fa-book" },
    { to: "/dashboard/announcements/view", label: "Announcements", icon: "fa-bullhorn" },
    { to: "/dashboard/link-child", label: "Link a Child", icon: "fa-link" },
    { to: "/dashboard/contact", label: "Contact School", icon: "fa-envelope" },
    { to: "/dashboard/profile", label: "Profile", icon: "fa-user" },
    { to: "/dashboard/exams/children", label: "Exam Registration", icon: "fa-file-signature" },
    { to: "/dashboard/affiliate", label: "Affiliate", icon: "fa-gift" },
  ],
  pupil: [
    { to: "/dashboard", label: "Overview", icon: "fa-chart-line", end: true },
    { to: "/dashboard/homework/mine", label: "My Homework", icon: "fa-book" },
    { to: "/dashboard/results", label: "My Results", icon: "fa-award" },
    { to: "/dashboard/announcements/view", label: "Announcements", icon: "fa-bullhorn" },
  ],
};

export default function DashboardLayout() {
  // ✅ FIXED: pull 'school' from context too
  const { user, school, logout, activeTrack, changeTrack } = useAuth();
  
  const navigate = useNavigate();
  const location = useLocation();
  const nav = NAV_BY_ROLE[user?.role] || [];
  
  const [unreadCount, setUnreadCount] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // ✅ FIXED: read from school.tracks, NOT user.schoolTracks
  const schoolTracks = school?.tracks || [];
  const hasMultipleTracks = schoolTracks.length > 1;
  const isAdminOrTeacher = ["admin", "proprietor", "teacher"].includes(user?.role);
  const showTrackToggle = hasMultipleTracks && isAdminOrTeacher;

  useEffect(() => {
    if (!["admin", "proprietor", "teacher"].includes(user?.role)) return;
    const fetchUnread = () => {
      api.get("/chat/unread/count")
        .then(({ data }) => setUnreadCount(data.data.count || 0))
        .catch(() => {});
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    if (location.pathname === "/dashboard/chat") setUnreadCount(0);
    setIsSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleTrackChange = (newTrack) => {
    changeTrack(newTrack);
    // Optional: reload to reset all component states cleanly
    window.location.reload();
  };

  return (
    <div className="min-h-screen flex bg-slate-50 relative overflow-hidden">
      
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden print:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transform transition-transform duration-300 ease-in-out print:hidden
        md:relative md:translate-x-0
        ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
      `}>
        <div className="p-5 border-b flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-blue-900 text-white flex items-center justify-center shadow-lg">
              <i className="fas fa-graduation-cap text-lg" />
            </div>
            <div>
              <div className="font-bold text-slate-800 leading-tight">Kaventra</div>
              <div className="text-xs text-slate-500">School Portal</div>
            </div>
          </div>
          <button 
            className="md:hidden text-slate-400 hover:text-slate-700"
            onClick={() => setIsSidebarOpen(false)}
          >
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>

        {/* ✅ Fixed: Use schoolTracks from context */}
        {showTrackToggle && (
          <div className="px-3 py-2 border-b bg-slate-50">
            <div className="text-xs text-slate-500 mb-1">Viewing:</div>
            <div className="text-xs font-bold text-blue-700 uppercase">
              {activeTrack === "secondary" ? "Secondary" : "Primary"}
            </div>
          </div>
        )}

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? "bg-blue-700 text-white font-medium shadow-md shadow-blue-700/20"
                    : "text-slate-700 hover:bg-slate-100"
                }`
              }
            >
              <div className="flex items-center gap-3">
                <i className={`fas ${item.icon} w-5 text-center`} />
                {item.label}
              </div>
              
              {item.label === "Chat" && unreadCount > 0 && (
                <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-600 hover:bg-red-50 font-medium"
          >
            <i className="fas fa-sign-out-alt w-5 text-center" />
            Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <header className="bg-white border-b border-slate-200 px-4 md:px-6 py-3 flex items-center justify-between print:hidden shrink-0">
          
          <div className="flex items-center gap-3">
            <button 
              className="md:hidden text-slate-600 hover:text-slate-900"
              onClick={() => setIsSidebarOpen(true)}
            >
              <i className="fas fa-bars text-xl"></i>
            </button>

            {showTrackToggle ? (
              <div className="flex items-center gap-2 bg-slate-100 rounded-lg p-1">
                {schoolTracks.includes("nursery_primary") && (
                  <button
                    onClick={() => handleTrackChange("nursery_primary")}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                      activeTrack === "nursery_primary"
                        ? "bg-white text-blue-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    <i className="fas fa-child mr-1"></i> Primary
                  </button>
                )}
                {schoolTracks.includes("secondary") && (
                  <button
                    onClick={() => handleTrackChange("secondary")}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                      activeTrack === "secondary"
                        ? "bg-white text-blue-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    <i className="fas fa-book-reader mr-1"></i> Secondary
                  </button>
                )}
              </div>
            ) : (
              <div className="text-sm text-slate-500 font-medium hidden sm:block">
                {user?.role?.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())} Dashboard
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-medium text-slate-800">{user?.fullName}</div>
              <div className="text-xs text-slate-500">{user?.email}</div>
            </div>
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              {user?.fullName?.charAt(0) || "U"}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      <WhatsAppButton />
    </div>
  );
}
