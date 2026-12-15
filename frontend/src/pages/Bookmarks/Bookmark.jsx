/**
 * Bookmark Jsx: React interface and interaction logic.
 * Defines the module's responsibilities and public behavior.
 */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, Trash2, MessageSquare, RefreshCw } from "lucide-react";
import { getUserBookmarks, removeBookmark, } from "../../services/bookmark/bookmark.service";
import styles from "./Bookmark.module.css";
/**
 * Bookmarks for this module's workflow.
 */
export default function Bookmarks() {
    const [bookmarks, setBookmarks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [removingId, setRemovingId] = useState(null);
    /**
     * Fetch Bookmarks for this module's workflow.
     */
    const fetchBookmarks = async () => {
        try {
            setLoading(true);
            setError("");
            const response = await getUserBookmarks();
            setBookmarks(Array.isArray(response?.data) ? response.data : []);
        }
        catch (error) {
            setError(error.response?.data?.message ||
                "Unable to load your bookmarks. Please try again.");
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchBookmarks();
    }, []);
    /**
     * Handle Remove Bookmark for this module's workflow.
     */
    const handleRemoveBookmark = async (questionId) => {
        try {
            setRemovingId(questionId);
            setError("");
            await removeBookmark(questionId);
            setBookmarks((previousBookmarks) => previousBookmarks.filter((bookmark) => bookmark.question_id !== questionId));
        }
        catch (error) {
            setError(error.response?.data?.message ||
                "Unable to remove this bookmark. Please try again.");
        }
        finally {
            setRemovingId(null);
        }
    };
    /**
     * Format Date for this module's workflow.
     */
    const formatDate = (date) => {
        if (!date)
            return "";
        return new Date(date).toLocaleDateString();
    };
    if (loading) {
        return (<div className={styles.status}>
        <RefreshCw className={styles.spinner} size={22}/>
        <p>Loading your bookmarks...</p>
      </div>);
    }
    return (<section className={styles.container}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.heading}>Your Bookmarks</h2>
          <p className={styles.description}>
            Questions you have saved to read later.
          </p>
        </div>

        <div className={styles.count}>
          <Bookmark size={18}/>
          <span>{bookmarks.length} saved</span>
        </div>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {bookmarks.length === 0 ? (<div className={styles.empty}>
          <Bookmark size={42}/>
          <h3>No bookmarks yet</h3>
          <p>
            You have not saved any questions. Browse the forum and bookmark
            questions you want to read later.
          </p>
          <Link to="/dashboard" className={styles.browseButton}>
            Browse Questions
          </Link>
        </div>) : (<div className={styles.list}>
          {bookmarks.map((bookmark) => (<article key={bookmark.bookmark_id} className={styles.card}>
              <div className={styles.cardContent}>
                <Link to={`/questions/${bookmark.question_hash}`} className={styles.questionTitle}>
                  {bookmark.title}
                </Link>

                <p className={styles.questionContent}>{bookmark.content}</p>

                <div className={styles.meta}>
                  <span>
                    <MessageSquare size={15}/>
                    {bookmark.first_name} {bookmark.last_name}
                  </span>

                  <span>Saved on {formatDate(bookmark.bookmarked_at)}</span>
                </div>

                <Link to={`/questions/${bookmark.question_hash}`} className={styles.viewLink}>
                  View Discussion
                </Link>
              </div>

              <button type="button" className={styles.removeButton} onClick={() => handleRemoveBookmark(bookmark.question_id)} disabled={removingId === bookmark.question_id} title="Remove bookmark">
                <Trash2 size={17}/>
                {removingId === bookmark.question_id ? "Removing..." : "Remove"}
              </button>
            </article>))}
        </div>)}
    </section>);
}
