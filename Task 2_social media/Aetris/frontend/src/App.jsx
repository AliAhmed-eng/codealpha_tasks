import { Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { SocketProvider } from "./context/SocketContext";
import { ImageProvider } from "./context/ImageContext";
import ProtectedRoute from "./components/ProtectedRoute";

const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Feed = lazy(() => import("./pages/Feed"));
const UserProfile = lazy(() => import("./pages/UserProfile"));
const NotificationsPage = lazy(() => import("./pages/NotificationsPage"));
const MessagesPage = lazy(() => import("./pages/MessagesPage"));
const BookmarksPage = lazy(() => import("./pages/BookmarksPage"));
const Landing = lazy(() => import("./pages/Landing"));
const Navbar = lazy(() => import("./components/Navbar"));

export default function App() {
    const { user } = useAuth();

    return (
        <SocketProvider>
            <ImageProvider>
            <Suspense fallback={null}>
                {user && <Navbar />}
            </Suspense>
            <Suspense fallback={null}>
                <Routes>
                    <Route path="/" element={<Landing />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute>
                                <Dashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/feed"
                        element={
                            <ProtectedRoute>
                                <Feed />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/notifications"
                        element={
                            <ProtectedRoute>
                                <NotificationsPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/messages"
                        element={
                            <ProtectedRoute>
                                <MessagesPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/bookmarks"
                        element={
                            <ProtectedRoute>
                                <BookmarksPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route path="/profile/:id" element={<UserProfile />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Suspense>
            </ImageProvider>
        </SocketProvider>
    );
}
