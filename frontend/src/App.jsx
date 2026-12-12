
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { NotificationProvider } from "./contexts/NotificationContext";

import Layout from "./components/Layout/Layout";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";

import Auth from "./pages/Auth/Auth";
import Dashboard from "./pages/Dashboard/Dashboard";
import Landing from "./pages/Landing/Landing";
import PostQuestion from "./pages/PostQuestion/PostQuestion";
import QuestionDetail from "./pages/QuestionDetail/QuestionDetail";
import MyQuestions from "./pages/MyQuestions/MyQuestions";
import RagDocuments from "./pages/RagDocuments/RagDocuments";
import Bookmarks from "./pages/Bookmarks/Bookmark";
import AIAssistant from "./pages/AI-Assistant/AI-Assistant";
import ProfileSettings from "./pages/ProfileSettings/ProfileSettings";
import Reports from "./pages/Reports/Reports";
import AdminQuestions from "./pages/AdminQuestions/AdminQuestions";

function AdminRoute({ children }) {
  const { isAdmin, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>a
        <NotificationProvider>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={<Auth />} />

            {/* Protected routes with Layout */}
            <Route element={<Layout />}>
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/questions/ask"
                element={
                  <ProtectedRoute>
                    <PostQuestion />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/my-questions"
                element={
                  <ProtectedRoute>
                    <MyQuestions />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/questions/:questionHash"
                element={
                  <ProtectedRoute>
                    <QuestionDetail />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/rag-documents"
                element={
                  <ProtectedRoute>
                    <RagDocuments />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/ai-assistant"
                element={
                  <ProtectedRoute>
                    <AIAssistant />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/bookmarks"
                element={
                  <ProtectedRoute>
                    <Bookmarks />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfileSettings />
                  </ProtectedRoute>
                }
              />

              {/* Admin-only routes */}
              <Route
                path="/reports"
                element={
                  <ProtectedRoute>
                    <AdminRoute>
                      <Reports />
                    </AdminRoute>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/questions"
                element={
                  <ProtectedRoute>
                    <AdminRoute>
                      <AdminQuestions />
                    </AdminRoute>
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
