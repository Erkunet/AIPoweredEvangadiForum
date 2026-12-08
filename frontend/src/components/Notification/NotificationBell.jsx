import {
  useState,
  useEffect,
  useRef,
} from 'react';

import {
  useNavigate,
} from 'react-router-dom';

import {
  Bell,
  BellOff,
  MessageSquare,
  ThumbsUp,
  CheckCheck,
  Trash2,
  RefreshCw,
  X,
} from 'lucide-react';

import {
  useNotifications,
} from '../../contexts/NotificationContext';

import styles from './NotificationBell.module.css';


/**
 * NEW - Notification bell.
 */
export default function NotificationBell() {

  const navigate = useNavigate();

  const containerRef = useRef(null);

  const buttonRef = useRef(null);

  const [isOpen, setIsOpen] =
    useState(false);

  const [filter, setFilter] =
    useState('all');

  const [busy, setBusy] =
    useState(false);

  const [operationError, setOperationError] =
    useState('');


  const {
    notifications,
    unreadCount,
    isConnected,
    isLoading,
    error,
    refreshNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();


  /**
   * NEW - Close notification dropdown.
   */
  useEffect(() => {

    if (!isOpen) return;

    const handleOutsideClick = event => {

      if (
        containerRef.current &&
        !containerRef.current.contains(
          event.target
        )
      ) {

        setIsOpen(false);

      }

    };

    const handleEscape = event => {

      if (event.key === 'Escape') {

        setIsOpen(false);

        buttonRef.current?.focus();

      }

    };

    document.addEventListener(
      'mousedown',
      handleOutsideClick
    );

    document.addEventListener(
      'keydown',
      handleEscape
    );

    return () => {

      document.removeEventListener(
        'mousedown',
        handleOutsideClick
      );

      document.removeEventListener(
        'keydown',
        handleEscape
      );

    };

  }, [isOpen]);


  /**
   * NEW - Toggle notification dropdown.
   */
  const handleToggle = () => {

    if (!isOpen) {

      setOperationError('');

      refreshNotifications();

    }

    setIsOpen(previous => !previous);

  };


  /**
   * NEW - Execute notification operation.
   */
  const runOperation = async operation => {

    if (busy) return;

    setBusy(true);

    setOperationError('');

    try {

      await operation();

    } catch (error) {

      setOperationError(
        error.response?.data?.msg ||
        error.response?.data?.message ||
        'Notification operation failed.'
      );

    } finally {

      setBusy(false);

    }

  };


  /**
   * NEW - Open notification.
   */
  const handleOpenNotification = notification => {

    runOperation(async () => {

      if (!notification.isRead) {

        await markAsRead(notification.id);

      }

      if (notification.questionHash) {

        setIsOpen(false);

        navigate(
          `/questions/${encodeURIComponent(
            notification.questionHash
          )}`
        );

      }

    });

  };


  /**
   * NEW - Mark all notifications as read.
   */
  const handleMarkAllAsRead = () => {

    runOperation(markAllAsRead);

  };


  /**
   * NEW - Delete notification.
   */
  const handleDelete = notificationId => {

    runOperation(async () => {

      await deleteNotification(
        notificationId
      );

    });

  };


  /**
   * NEW - Get notification icon.
   */
  const getNotificationIcon = type => {

    switch (type) {

      case 'new_answer':

        return <MessageSquare size={18} />;

      case 'new_comment':

        return <MessageSquare size={18} />;

      case 'answer_upvote':

        return <ThumbsUp size={18} />;

      default:

        return <Bell size={18} />;

    }

  };


  /**
   * NEW - Format notification time.
   */
  const formatNotificationTime = value => {

    if (!value) return '';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return '';
    }

    const seconds = Math.max(
      0,
      Math.floor(
        (Date.now() - date.getTime()) / 1000
      )
    );

    if (seconds < 60) {
      return 'Just now';
    }

    const minutes = Math.floor(seconds / 60);

    if (minutes < 60) {
      return `${minutes} min ago`;
    }

    const hours = Math.floor(minutes / 60);

    if (hours < 24) {
      return `${hours} hr ago`;
    }

    const days = Math.floor(hours / 24);

    if (days < 7) {
      return `${days} day${days === 1 ? '' : 's'} ago`;
    }

    return date.toLocaleDateString();

  };


  // Filter notification list.

  const filteredNotifications =
    filter === 'unread'

      ? notifications.filter(
          item => !item.isRead
        )

      : notifications;


  return (

    <div
      ref={containerRef}
      className={styles.notification}
    >

      {/* NEW - Notification bell button */}

      <button
        ref={buttonRef}
        type='button'
        className={styles.notification__bell}
        onClick={handleToggle}
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={isOpen}
        aria-controls='notification-panel'
        title='Notifications'
      >

        <Bell size={22} />

        {unreadCount > 0 && (

          <span
            className={styles.notification__badge}
          >

            {unreadCount > 99
              ? '99+'
              : unreadCount}

          </span>

        )}

      </button>


      {/* NEW - Notification dropdown */}

      {isOpen && (

        <section
          id='notification-panel'
          className={styles.notification__dropdown}
          aria-label='Notifications'
        >

          {/* Notification heading */}

          <div
            className={styles.notification__header}
          >

            <div>

              <h3
                className={styles.notification__title}
              >
                Notifications
              </h3>

              <div
                className={styles.notification__status}
              >

                <span
                  className={
                    isConnected

                      ? styles.notification__online

                      : styles.notification__offline
                  }
                />

                <span>

                  {isConnected
                    ? 'Live'
                    : 'Disconnected'}

                  {' · '}

                  {unreadCount} unread

                </span>

              </div>

            </div>

            <button
              type='button'
              className={styles.notification__iconButton}
              onClick={() => {

                setIsOpen(false);

                buttonRef.current?.focus();

              }}
              aria-label='Close notifications'
            >

              <X size={18} />

            </button>

          </div>


          {/* Notification actions */}

          <div
            className={styles.notification__toolbar}
          >

            <button
              type='button'
              className={styles.notification__markAll}
              onClick={handleMarkAllAsRead}
              disabled={busy || unreadCount === 0}
            >

              <CheckCheck size={16} />

              Mark all as read

            </button>

            <button
              type='button'
              className={styles.notification__iconButton}
              onClick={refreshNotifications}
              disabled={isLoading || busy}
              aria-label='Refresh notifications'
              title='Refresh notifications'
            >

              <RefreshCw size={16} />

            </button>

          </div>


          {/* Notification filters */}

          <div
            className={styles.notification__filters}
          >

            <button
              type='button'
              className={[
                styles.notification__filter,

                filter === 'all'
                  ? styles.notification__filterActive
                  : '',
              ].join(' ')}
              onClick={() => setFilter('all')}
              aria-pressed={filter === 'all'}
            >

              All

            </button>

            <button
              type='button'
              className={[
                styles.notification__filter,

                filter === 'unread'
                  ? styles.notification__filterActive
                  : '',
              ].join(' ')}
              onClick={() => setFilter('unread')}
              aria-pressed={filter === 'unread'}
            >

              Unread ({unreadCount})

            </button>

          </div>


          {/* Error messages */}

          {(error || operationError) && (

            <p
              className={styles.notification__error}
              role='alert'
            >

              {operationError || error}

            </p>

          )}


          {/* Notification list */}

          <div
            className={styles.notification__list}
            aria-busy={isLoading}
          >

            {isLoading &&
              notifications.length === 0 && (

              <p
                className={styles.notification__empty}
                role='status'
              >

                Loading notifications...

              </p>

            )}


            {!isLoading &&
              !error &&
              filteredNotifications.length === 0 && (

              <div
                className={styles.notification__empty}
              >

                <BellOff size={30} />

                <h4>

                  No notifications

                </h4>

                <p>

                  {filter === 'unread'

                    ? 'You have no unread notifications in this list.'

                    : 'New notifications will appear here.'}

                </p>

              </div>

            )}


            {filteredNotifications.map(
              notification => (

              <div
                key={notification.id}
                className={[
                  styles.notification__item,

                  !notification.isRead
                    ? styles.notification__unread
                    : '',
                ].join(' ')}
              >

                <button
                  type='button'
                  className={styles.notification__content}
                  disabled={busy}
                  onClick={() =>
                    handleOpenNotification(notification)
                  }
                >

                  {/* Notification icon */}

                  <div
                    className={styles.notification__itemIcon}
                  >

                    {getNotificationIcon(
                      notification.type
                    )}

                  </div>


                  {/* Notification text */}

                  <div
                    className={styles.notification__body}
                  >

                    <div
                      className={styles.notification__itemHeading}
                    >

                      <h4>

                        {notification.title}

                      </h4>

                      {!notification.isRead && (

                        <span
                          className={styles.notification__unreadDot}
                          aria-label='Unread'
                        />

                      )}

                    </div>

                    <p
                      className={styles.notification__message}
                    >

                      {notification.message}

                    </p>

                    <span
                      className={styles.notification__time}
                    >

                      {formatNotificationTime(
                        notification.createdAt
                      )}

                    </span>

                  </div>

                </button>


                {/* Delete notification */}

                <button
                  type='button'
                  className={styles.notification__delete}
                  disabled={busy}
                  onClick={() =>
                    handleDelete(notification.id)
                  }
                  aria-label='Delete notification'
                  title='Delete notification'
                >

                  <Trash2 size={15} />

                </button>

              </div>

            ))}

          </div>


          {/* Notification footer */}

          <div
            className={styles.notification__footer}
          >

            Showing {filteredNotifications.length}
            {' '}recent notifications

          </div>

        </section>

      )}

    </div>

  );

}