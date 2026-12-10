
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Search,
  LogOut,
  Sparkles,
  Bell,
  CheckCheck,
  Check,
  Trash2,
  X,
} from "lucide-react";

import { useNotifications } from "../../contexts/NotificationContext";

import styles from "./Navbar.module.css";

/**
 * Top bar: page title, search, notifications, and user actions.
 */
export default function Navbar({ title, subtitle, user, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [searchTerm, setSearchTerm] = useState(() => {
    const params = new URLSearchParams(location.search);
    return params.get("q") || params.get("semantic") || "";
  });

  const [showNotifications, setShowNotifications] = useState(false);

  const {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  // Keep search input synchronized with the URL.
  useEffect(() => {
    if (location.pathname === "/dashboard") {
      const params = new URLSearchParams(location.search);
      setSearchTerm(params.get("q") || params.get("semantic") || "");
    } else {
      setSearchTerm("");
    }
  }, [location.search, location.pathname]);

  // Debounced keyword search.
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchTerm.trim() !== "") {
        navigate(`/dashboard?q=${encodeURIComponent(searchTerm)}`);
      } else if (
        location.pathname === "/dashboard" &&
        !new URLSearchParams(location.search).get("semantic")
      ) {
        navigate("/dashboard");
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, navigate, location.pathname]);

  const handleSemanticSearch = (e) => {
    e.preventDefault();

    if (searchTerm.trim().length >= 3) {
      navigate(`/dashboard?semantic=${encodeURIComponent(searchTerm)}`);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();

    if (searchTerm.trim()) {
      navigate(`/dashboard?q=${encodeURIComponent(searchTerm)}`);
    }
  };

  // Mark one notification as read and open its related question.
  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.isRead) {
        await markAsRead(notification.id);
      }

      setShowNotifications(false);

      if (notification.questionHash) {
        navigate(`/questions/${notification.questionHash}`);
      }
    } catch (error) {
      console.error("Failed to open notification:", error);
    }
  };

  // Mark all notifications as read.
  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };

  // Delete one notification.
  const handleDeleteNotification = async (e, notificationId) => {
    e.stopPropagation();

    try {
      await deleteNotification(notificationId);
    } catch (error) {
      console.error("Failed to delete notification:", error);
    }
  };

  const formatNotificationDate = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "";
    }

    return parsedDate.toLocaleString();
  };

  return (
    <header className={styles.navbar}>
      <div className={styles.navbar__titleBlock}>
        <h2 className={styles.navbar__pageTitle}>{title}</h2>

        {subtitle ? (
          <p className={styles.navbar__pageSubtitle}>{subtitle}</p>
        ) : null}
      </div>

      <form className={styles.navbar__search} onSubmit={handleSearchSubmit}>
        <div className={styles["navbar__search-icon"]}>
          <Search size={15} />
        </div>

        <input
          id="search"
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search questions by keyword…"
          className={styles["navbar__search-input"]}
          aria-label="Search questions by keyword"
        />

        {searchTerm.length >= 3 && (
          <button
            type="button"
            onClick={handleSemanticSearch}
            className={styles["navbar__semantic-button"]}
            title="Use AI Semantic Search"
          >
            <Sparkles size={14} />
            <span className={styles["navbar__semantic-text"]}>AI Search</span>
          </button>
        )}
      </form>

      <div className={styles.navbar__actions}>
        {/* Notifications */}
        {user && (
          <div className={styles.navbar__notificationWrapper}>
            <button
              type="button"
              className={styles.navbar__notification}
              onClick={() => setShowNotifications((previous) => !previous)}
              aria-label={`Notifications. ${unreadCount} unread`}
              aria-expanded={showNotifications}
              title="Notifications"
            >
              <Bell size={21} />

              {unreadCount > 0 && (
                <span className={styles.navbar__notificationBadge}>
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className={styles.navbar__notificationDropdown}>
                <div className={styles.navbar__notificationHeader}>
                  <div>
                    <h3>Notifications</h3>
                    <span>{unreadCount} unread</span>
                  </div>

                  <div className={styles.navbar__notificationHeaderActions}>
                    <button
                      type="button"
                      onClick={handleMarkAllAsRead}
                      disabled={unreadCount === 0}
                      title="Mark all as read"
                      aria-label="Mark all as read"
                    >
                      <CheckCheck size={18} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      title="Close notifications"
                      aria-label="Close notifications"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </div>

                <div className={styles.navbar__notificationList}>
                  {isLoading && notifications.length === 0 ? (
                    <p className={styles.navbar__notificationEmpty}>
                      Loading notifications...
                    </p>
                  ) : notifications.length === 0 ? (
                    <p className={styles.navbar__notificationEmpty}>
                      You have no notifications yet.
                    </p>
                  ) : (
                    notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`${styles.navbar__notificationItem} ${
                          !notification.isRead
                            ? styles["navbar__notificationItem--unread"]
                            : ""
                        }`}
                      >
                        <button
                          type="button"
                          className={styles.navbar__notificationContent}
                          onClick={() => handleNotificationClick(notification)}
                        >
                          <span className={styles.navbar__notificationTitle}>
                            {notification.title}
                          </span>

                          <span className={styles.navbar__notificationMessage}>
                            {notification.message}
                          </span>

                          <span className={styles.navbar__notificationDate}>
                            {formatNotificationDate(notification.createdAt)}
                          </span>
                        </button>

                        <div className={styles.navbar__notificationItemActions}>
                          {!notification.isRead && (
                            <button
                              type="button"
                              onClick={() => markAsRead(notification.id)}
                              title="Mark as read"
                              aria-label="Mark notification as read"
                            >
                              <Check size={16} />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={(e) =>
                              handleDeleteNotification(e, notification.id)
                            }
                            title="Delete notification"
                            aria-label="Delete notification"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* User information */}
        <div className={styles.navbar__user}>
          <span className={styles["navbar__user-name"]}>
            {user ? `${user.firstName} ${user.lastName}` : "Guest"}
          </span>

          <div className={styles["navbar__user-avatar"]}>
            <img
              src={
                user?.avatar ||
                `https://ui-avatars.com/api/?name=${
                  user?.firstName || "User"
                }+${user?.lastName || ""}&background=random`
              }
              alt="avatar"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        {/* Logout */}
        {user && (
          <button
            type="button"
            className={styles.navbar__logout}
            onClick={onLogout}
            aria-label="Logout"
            title="Logout"
          >
            <LogOut size={20} />
          </button>
        )}
      </div>
    </header>
  );
}
