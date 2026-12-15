/**
 * Protected Route Jsx: React interface and interaction logic.
 * Defines the module's responsibilities and public behavior.
 */
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import styles from './ProtectedRoute.module.css';
/**
 * Protected Route for this module's workflow.
 */
export default function ProtectedRoute({ children }) {
    const { isAuthenticated, loading } = useAuth();
    const location = useLocation();
    if (loading) {
        return (<div className={styles.protectedRoute__screen} role='status'>
        <div className={styles.protectedRoute__spinner} aria-hidden/>
        <span>Checking your session…</span>
      </div>);
    }
    if (!isAuthenticated) {
        return <Navigate to='/auth' state={{ from: location }} replace/>;
    }
    return children;
}
