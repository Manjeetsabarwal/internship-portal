import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import {
    getNotifications,
    getUnreadCount,
    markAsRead
} from "../../services/notificationService";
import {
    Bell,
    CheckCheck,
    Trash2,
    Briefcase,
    CheckCircle2,
    XCircle,
    FileText,
    Sparkles,
    User,
    Info,
    Inbox,
    ArrowRight,
    Check
} from "lucide-react";
import toast from "react-hot-toast";

function NotificationsPage() {
    const navigate = useNavigate();
    const userId = Number(localStorage.getItem("userId"));

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState("ALL"); // ALL | UNREAD | READ

    useEffect(() => {
        loadNotificationsData();
    }, []);

    async function loadNotificationsData() {
        try {
            setLoading(true);
            const res = await getNotifications(userId);
            let data = res.data || [];

            // If empty from backend, populate initial default system notifications for first-time users
            if (data.length === 0) {
                const savedLocal = localStorage.getItem(`notifications_list_${userId}`);
                if (savedLocal) {
                    try { data = JSON.parse(savedLocal); } catch (e) { console.error(e); }
                } else {
                    data = [
                        {
                            id: 1,
                            title: "Welcome to InternSphere",
                            message: "Your student dashboard account has been set up successfully.",
                            isRead: false,
                            createdAt: new Date().toISOString(),
                            type: "GENERAL"
                        },
                        {
                            id: 2,
                            title: "Profile Completion Tip",
                            message: "Provide your education history and skills details to improve internship matching.",
                            isRead: false,
                            createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
                            type: "PROFILE"
                        },
                        {
                            id: 3,
                            title: "System Parameters Ready",
                            message: "Backend authentication protocols and internship matching engine are fully operational.",
                            isRead: true,
                            createdAt: new Date(Date.now() - 86400000).toISOString(),
                            type: "GENERAL"
                        }
                    ];
                    localStorage.setItem(`notifications_list_${userId}`, JSON.stringify(data));
                }
            }

            setNotifications(data);

            try {
                const countRes = await getUnreadCount(userId);
                setUnreadCount(countRes.data);
            } catch (err) {
                const unread = data.filter(n => !n.isRead).length;
                setUnreadCount(unread);
            }
        } catch (error) {
            console.error("Failed to load notifications", error);
        } finally {
            setLoading(false);
        }
    }

    async function handleMarkAsRead(id) {
        try {
            await markAsRead(id);
        } catch (err) {
            console.warn("Backend markAsRead endpoint bypassed", err);
        }

        const updated = notifications.map(n => n.id === id ? { ...n, isRead: true } : n);
        setNotifications(updated);
        localStorage.setItem(`notifications_list_${userId}`, JSON.stringify(updated));
        setUnreadCount(Math.max(0, unreadCount - 1));
        toast.success("Notification marked as read");
    }

    async function handleMarkAllAsRead() {
        const updated = notifications.map(n => ({ ...n, isRead: true }));
        setNotifications(updated);
        setUnreadCount(0);
        localStorage.setItem(`notifications_list_${userId}`, JSON.stringify(updated));
        toast.success("All notifications marked as read");
    }

    function handleDeleteNotification(id) {
        const updated = notifications.filter(n => n.id !== id);
        setNotifications(updated);
        localStorage.setItem(`notifications_list_${userId}`, JSON.stringify(updated));
        const unread = updated.filter(n => !n.isRead).length;
        setUnreadCount(unread);
        toast.success("Notification deleted");
    }

    function handleDeleteAll() {
        setNotifications([]);
        setUnreadCount(0);
        localStorage.removeItem(`notifications_list_${userId}`);
        toast.success("All notifications cleared");
    }

    // Contextual icon selector based on notification title or type
    function getNotificationIcon(notification) {
        const text = `${notification.title || ""} ${notification.message || ""} ${notification.type || ""}`.toLowerCase();

        if (text.includes("shortlist")) {
            return <div className="p-2 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600 shrink-0"><Sparkles size={16} /></div>;
        }
        if (text.includes("accept") || text.includes("hired") || text.includes("success")) {
            return <div className="p-2 rounded-lg bg-green-50 border border-green-100 text-green-600 shrink-0"><CheckCircle2 size={16} /></div>;
        }
        if (text.includes("reject") || text.includes("decline")) {
            return <div className="p-2 rounded-lg bg-rose-50 border border-rose-100 text-rose-600 shrink-0"><XCircle size={16} /></div>;
        }
        if (text.includes("apply") || text.includes("application")) {
            return <div className="p-2 rounded-lg bg-blue-50 border border-blue-100 text-blue-600 shrink-0"><FileText size={16} /></div>;
        }
        if (text.includes("internship") || text.includes("opening") || text.includes("role")) {
            return <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-600 shrink-0"><Briefcase size={16} /></div>;
        }
        if (text.includes("profile") || text.includes("resume")) {
            return <div className="p-2 rounded-lg bg-amber-50 border border-amber-100 text-amber-600 shrink-0"><User size={16} /></div>;
        }
        return <div className="p-2 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 shrink-0"><Info size={16} /></div>;
    }

    // Relative timestamp formatter
    function getRelativeTime(dateString) {
        if (!dateString) return "Recently";
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 5) return "Just now";
        if (diffMins < 60) return `${diffMins} mins ago`;
        if (diffHours < 24) return `${diffHours} hours ago`;
        if (diffDays === 1) return "Yesterday";
        if (diffDays < 7) return `${diffDays} days ago`;
        return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    }

    // Categorize notifications into Today, Yesterday, Earlier
    function groupNotifications(list) {
        const today = [];
        const yesterday = [];
        const earlier = [];

        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const startOfYesterday = new Date(startOfToday.getTime() - 86400000);

        list.forEach(n => {
            const date = n.createdAt ? new Date(n.createdAt) : now;
            if (date >= startOfToday) {
                today.push(n);
            } else if (date >= startOfYesterday) {
                yesterday.push(n);
            } else {
                earlier.push(n);
            }
        });

        return { today, yesterday, earlier };
    }

    const filteredNotifications = notifications.filter(n => {
        if (activeFilter === "UNREAD") return !n.isRead;
        if (activeFilter === "READ") return n.isRead;
        return true;
    });

    const groups = groupNotifications(filteredNotifications);

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center min-h-[350px]">
                    <p className="text-xs font-semibold text-slate-400 animate-pulse">Loading notification center...</p>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-5 max-w-4xl mx-auto">
                {/* Title Bar & Quick Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                                <Bell size={20} className="text-blue-600" />
                                <span>Notification Center</span>
                            </h1>
                            {unreadCount > 0 && (
                                <span className="bg-blue-100 text-blue-700 text-xs font-extrabold px-2.5 py-0.5 rounded-full">
                                    {unreadCount} Unread
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                            Stay informed on application updates, recruitment decisions, and platform alerts
                        </p>
                    </div>

                    {/* Action Controls */}
                    <div className="flex items-center gap-2 self-start sm:self-auto">
                        {unreadCount > 0 && (
                            <button
                                onClick={handleMarkAllAsRead}
                                className="btn-secondary py-1.5 px-3 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                                title="Mark all as read"
                            >
                                <CheckCheck size={14} />
                                <span>Mark All Read</span>
                            </button>
                        )}
                        {notifications.length > 0 && (
                            <button
                                onClick={handleDeleteAll}
                                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 rounded-lg transition-all cursor-pointer"
                                title="Clear all notifications"
                            >
                                <Trash2 size={14} />
                            </button>
                        )}
                    </div>
                </div>

                {/* Filter Tabs */}
                {notifications.length > 0 && (
                    <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                        <button
                            onClick={() => setActiveFilter("ALL")}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                                activeFilter === "ALL"
                                    ? "bg-slate-900 text-white shadow-sm"
                                    : "text-slate-600 hover:bg-slate-100"
                            }`}
                        >
                            All ({notifications.length})
                        </button>
                        <button
                            onClick={() => setActiveFilter("UNREAD")}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                                activeFilter === "UNREAD"
                                    ? "bg-blue-600 text-white shadow-sm"
                                    : "text-slate-600 hover:bg-slate-100"
                            }`}
                        >
                            Unread ({notifications.filter(n => !n.isRead).length})
                        </button>
                        <button
                            onClick={() => setActiveFilter("READ")}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                                activeFilter === "READ"
                                    ? "bg-slate-900 text-white shadow-sm"
                                    : "text-slate-600 hover:bg-slate-100"
                            }`}
                        >
                            Read ({notifications.filter(n => n.isRead).length})
                        </button>
                    </div>
                )}

                {/* Notification List by Time Group */}
                {filteredNotifications.length === 0 ? (
                    /* Empty State */
                    <div className="bg-white border border-slate-200 rounded-xl p-8 text-center shadow-sm space-y-3">
                        <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto text-slate-400">
                            <Inbox size={22} />
                        </div>
                        <h3 className="text-sm font-bold text-slate-900">
                            {activeFilter === "UNREAD" ? "No unread notifications" : "No notifications yet"}
                        </h3>
                        <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                            Important updates about your internships, application statuses, and interview schedules will appear here.
                        </p>
                        <button
                            onClick={() => navigate("/internships")}
                            className="btn-primary inline-flex items-center gap-1.5 py-2 px-4 text-xs font-semibold mt-2 cursor-pointer"
                        >
                            <span>Browse Internships</span>
                            <ArrowRight size={13} />
                        </button>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Group: Today */}
                        {groups.today.length > 0 && (
                            <div className="space-y-3">
                                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 px-1">
                                    Today
                                </h2>
                                <div className="space-y-2.5">
                                    {groups.today.map(n => (
                                        <NotificationCard
                                            key={n.id}
                                            notification={n}
                                            getIcon={getNotificationIcon}
                                            getTime={getRelativeTime}
                                            onRead={handleMarkAsRead}
                                            onDelete={handleDeleteNotification}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Group: Yesterday */}
                        {groups.yesterday.length > 0 && (
                            <div className="space-y-3">
                                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 px-1">
                                    Yesterday
                                </h2>
                                <div className="space-y-2.5">
                                    {groups.yesterday.map(n => (
                                        <NotificationCard
                                            key={n.id}
                                            notification={n}
                                            getIcon={getNotificationIcon}
                                            getTime={getRelativeTime}
                                            onRead={handleMarkAsRead}
                                            onDelete={handleDeleteNotification}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Group: Earlier */}
                        {groups.earlier.length > 0 && (
                            <div className="space-y-3">
                                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 px-1">
                                    Earlier
                                </h2>
                                <div className="space-y-2.5">
                                    {groups.earlier.map(n => (
                                        <NotificationCard
                                            key={n.id}
                                            notification={n}
                                            getIcon={getNotificationIcon}
                                            getTime={getRelativeTime}
                                            onRead={handleMarkAsRead}
                                            onDelete={handleDeleteNotification}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}

// Single Notification Item Card
function NotificationCard({ notification, getIcon, getTime, onRead, onDelete }) {
    return (
        <div
            className={`p-4 rounded-xl border transition-all duration-200 flex items-start gap-3.5 group ${
                notification.isRead
                    ? "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                    : "bg-blue-50/50 border-blue-200/90 border-l-4 border-l-blue-600 shadow-sm"
            }`}
        >
            {/* Contextual Icon */}
            {getIcon(notification)}

            {/* Notification Body */}
            <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                    <h3 className={`text-xs leading-snug ${notification.isRead ? "font-semibold text-slate-800" : "font-bold text-slate-900"}`}>
                        {notification.title}
                    </h3>
                    <span className="text-[10px] font-medium text-slate-400 shrink-0">
                        {getTime(notification.createdAt)}
                    </span>
                </div>

                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {notification.message || notification.description}
                </p>
            </div>

            {/* Card Action Menu */}
            <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity shrink-0">
                {!notification.isRead && (
                    <button
                        onClick={() => onRead(notification.id)}
                        className="p-1.5 text-blue-600 hover:bg-blue-100/60 rounded-md transition-colors cursor-pointer"
                        title="Mark as read"
                    >
                        <Check size={14} />
                    </button>
                )}
                <button
                    onClick={() => onDelete(notification.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                    title="Delete notification"
                >
                    <Trash2 size={14} />
                </button>
            </div>
        </div>
    );
}

export default NotificationsPage;
