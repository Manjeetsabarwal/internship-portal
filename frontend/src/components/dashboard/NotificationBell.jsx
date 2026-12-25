import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import {
    getNotifications,
    getUnreadCount,
    markAsRead
} from "../../services/notificationService";

function NotificationBell() {

    const userId = Number(localStorage.getItem("userId"));

    const [notifications, setNotifications] = useState([]);
    const [count, setCount] = useState(0);
    const [open, setOpen] = useState(false);

    const dropdownRef = useRef(null);

    useEffect(() => {

        loadNotifications();

    }, []);

    useEffect(() => {

        function handleClickOutside(event) {

            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setOpen(false);
            }

        }

        document.addEventListener("mousedown", handleClickOutside);

        return () =>
            document.removeEventListener(
                "mousedown",
                handleClickOutside
            );

    }, []);

    async function loadNotifications() {

        try {

            const notificationResponse =
                await getNotifications(userId);

            setNotifications(notificationResponse.data);

            const countResponse =
                await getUnreadCount(userId);

            setCount(countResponse.data);

        }

        catch (error) {

            console.log(error);

        }

    }

    async function handleNotification(notification) {

        if (!notification.isRead) {

            await markAsRead(notification.id);

            loadNotifications();

        }

    }

    function formatDate(date) {

        return new Date(date).toLocaleDateString();

    }

    const navigate = useNavigate();

    return (
        <div
            className="relative shrink-0"
            ref={dropdownRef}
        >
            <button
                onClick={() => setOpen(!open)}
                className="relative p-2 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                title="Notifications"
            >
                <Bell size={18} />
                {count > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                        {count}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 mt-3 w-96 max-w-[calc(100vw-2rem)] bg-white rounded-xl border border-slate-200 shadow-xl z-50 overflow-hidden">
                    <div className="p-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                        <h2 className="font-bold text-xs text-slate-900 uppercase tracking-wider">
                            Notifications ({count} Unread)
                        </h2>
                        <button
                            onClick={() => { setOpen(false); navigate("/notifications"); }}
                            className="text-[11px] font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                        >
                            View Center →
                        </button>
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                        {notifications.length === 0 ? (
                            <div className="p-6 text-center text-xs text-slate-500 font-medium">
                                No notifications yet
                            </div>
                        ) : (
                            notifications.slice(0, 5).map((notification) => (
                                <div
                                    key={notification.id}
                                    onClick={() => {
                                        handleNotification(notification);
                                        setOpen(false);
                                        navigate("/notifications");
                                    }}
                                    className={`p-3.5 cursor-pointer hover:bg-slate-50 transition text-xs ${
                                        notification.isRead ? "bg-white" : "bg-blue-50/40 font-semibold"
                                    }`}
                                >
                                    <h3 className="font-bold text-slate-900 leading-tight">
                                        {notification.title}
                                    </h3>
                                    <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">
                                        {notification.message}
                                    </p>
                                    <span className="text-[10px] text-slate-400 mt-1.5 block font-medium">
                                        {formatDate(notification.createdAt)}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );

}

export default NotificationBell;
