/**
 * Route map: public pages live outside `Layout`; forum tools use `Layout` + `ProtectedRoute`.
 * Add new `<Route>` entries here, then wire navigation in `Sidebar.jsx` and
 * `Layout.jsx` (`getTitle` / `getSubtitle`) so the shell stays in sync.
 */
import React from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

/* ==========================================
   AUTHENTICATION CONTEXT
========================================== */
import { AuthProvider } from './contexts/AuthContext';
/* ==========================================
   NEW - NOTIFICATION CONTEXT
========================================== */
import {
  NotificationProvider,
} from './contexts/NotificationContext';

/* ==========================================
   LAYOUT AND ROUTE PROTECTION
========================================== */

import Layout from './components/Layout/Layout';

import ProtectedRoute
  from './components/ProtectedRoute/ProtectedRoute';

/* ==========================================
   EXISTING PAGES
========================================== */

import Landing from './pages/Landing/Landing';

import Auth from './pages/Auth/Auth';

import Dashboard from './pages/Dashboard/Dashboard';

import MyQuestions
  from './pages/MyQuestions/MyQuestions.jsx';

import PostQuestion
  from './pages/PostQuestion/PostQuestion.jsx';

import QuestionDetail
  from './pages/QuestionDetail/QuestionDetail.jsx';

import RagDocuments
  from './pages/RagDocuments/RagDocuments';

/* ==========================================
   MANAGEMENT PAGES
========================================== */

import Users from './pages/Users/Users';

import Roles from './pages/roles/Roles';

import Reports from './pages/Reports/Reports';

import ProfileSettings
  from './pages/Profile-settings/ProfileSettings';

/* ==========================================
   APPLICATION
========================================== */

function App() {
  return (

    <BrowserRouter>

      <AuthProvider>

        <NotificationProvider>

          <Routes>

            {/* =================================
                PUBLIC ROUTES
            ================================= */}

            <Route
              path='/'
              element={<Landing />}
            />

            <Route
              path='/auth'
              element={<Auth />}
            />


            {/* =================================
                AUTHENTICATED LAYOUT
            ================================= */}

            <Route
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >

              {/* HOME */}

              <Route
                path='/dashboard'
                element={<Dashboard />}
              />


              {/* =================================
                  MANAGE SYSTEM USERS
                  ADMIN ONLY
              ================================= */}

              <Route
                path='/manage-system-users/users'
                element={
                  <ProtectedRoute roles={['admin']}>
                    <Users />
                  </ProtectedRoute>
                }
              />


              {/* MANAGE ROLES */}

              <Route
                path='/manage-system-users/roles'
                element={
                  <ProtectedRoute roles={['admin']}>
                    <Roles />
                  </ProtectedRoute>
                }
              />


              {/* =================================
                  REPORTS AND STATISTICS
                  ADMIN ONLY
              ================================= */}

              <Route
                path='/reports'
                element={
                  <ProtectedRoute roles={['admin']}>
                    <Reports />
                  </ProtectedRoute>
                }
              />


              {/* =================================
                  YOUR TOPICS
              ================================= */}

              <Route
                path='/my-questions'
                element={<MyQuestions />}
              />


              {/* =================================
                  POST QUESTION
              ================================= */}

              <Route
                path='/questions/ask'
                element={<PostQuestion />}
              />


              {/* =================================
                  QUESTION DETAILS
              ================================= */}

              <Route
                path='/questions/:questionHash'
                element={<QuestionDetail />}
              />


              {/* =================================
                  KNOWLEDGE BASE
              ================================= */}

              <Route
                path='/rag-documents'
                element={<RagDocuments />}
              />


              {/* =================================
                  PROFILE SETTINGS
                  ALL ACTIVE ROLES
              ================================= */}

              <Route
                path='/profile-settings'
                element={<ProfileSettings />}
              />

            </Route>


            {/* =================================
                CATCH-ALL ROUTE
            ================================= */}

            <Route
              path='*'
              element={<Navigate to='/' replace />}
            />

          </Routes>

        </NotificationProvider>

      </AuthProvider>

    </BrowserRouter>

  );
}

export default App;