import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import "./index.css";

import Home from "./pages/public/Home";
import Login from "./pages/auth/Login";
import RecoverPassword from "./pages/auth/RecoverPassword";
import Register from "./pages/auth/Register";
import Dashboard from "./pages/student/Dashboard";
import BrowseInternships from "./pages/student/BrowseInternships";
import InternshipDetails from "./pages/student/InternshipDetails";
import StudentInternshipDetails from "./pages/student/StudentInternshipDetails";
import MyApplications from "./pages/student/MyApplications";
import AdminDashboard from "./pages/admin/Dashboard";
import ManageInternships from "./pages/admin/ManageInternships";
import ManageApplications from "./pages/admin/ManageApplications";
import Profile from "./pages/student/Profile";
import AdminLogin from "./pages/admin/AdminLogin";
import ProtectedRoute from "./components/routes/ProtectedRoute";
import StudentRoute from "./components/routes/StudentRoute";
import AdminRoute from "./components/routes/AdminRoute";
import Settings from "./pages/student/Settings";
import ManageStudents from "./pages/admin/ManageStudents";
import StudentDetails from "./pages/admin/StudentDetails";
import MySavedInternships from "./pages/student/MySavedInternships";
import NotificationsPage from "./pages/student/NotificationsPage";
import AdminProfile from "./pages/admin/AdminProfile";
import AdminSettings from "./pages/admin/AdminSettings";
import NotFound from "./pages/public/NotFound";
import About from "./pages/public/About";
import Contact from "./pages/public/Contact";
import Support from "./pages/public/Support";
import Documents from "./pages/student/Documents";
import VerifyDocument from "./pages/public/VerifyDocument";
import EnrollmentControls from "./pages/admin/EnrollmentControls";
import DocumentTemplates from "./pages/admin/DocumentTemplates";
import TopicManagement from "./pages/admin/TopicManagement";
import InstructorLogin from "./pages/instructor/InstructorLogin";
import InstructorDashboard from "./pages/instructor/InstructorDashboard";
import InstructorRoute from "./components/routes/InstructorRoute";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>

    <Toaster
    position="top-right"
    reverseOrder={false}
    gutter={10}
    toastOptions={{
        duration: 3000,
        style: {
            background: "#ffffff",
            color: "#0f172a",
            border: "1px solid #e2e8f0",
            borderRadius: "12px",
            padding: "14px 16px",
            fontSize: "14px",
            fontWeight: "500",
            boxShadow: "0 8px 30px rgba(0,0,0,0.08)"
        },

        success: {
            iconTheme: {
                primary: "#16a34a",
                secondary: "#ffffff",
            },
        },

        error: {
            iconTheme: {
                primary: "#dc2626",
                secondary: "#ffffff",
            },
        },
    }}
/>

      <Routes>

        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />
        <Route path="/recover-password" element={<RecoverPassword />} />

        <Route path="/register" element={<Register />} />
        <Route path="/cafe/login" element={<InstructorLogin />} />
        <Route path="/instructor/login" element={<InstructorLogin />} />
        <Route path="/instructor/dashboard" element={<ProtectedRoute><InstructorRoute><InstructorDashboard /></InstructorRoute></ProtectedRoute>} />
        <Route path="/verify/:documentId" element={<VerifyDocument />} />

        <Route
    path="/dashboard"
    element={
        <ProtectedRoute>
            <StudentRoute>
                <Dashboard />
            </StudentRoute>
        </ProtectedRoute>
    }
/>

        <Route path="/internships" element={<BrowseInternships />} />

        <Route path="/internships/:id" element={<InternshipDetails />} />

        <Route
            path="/dashboard/internships/:id"
            element={
                <ProtectedRoute>
                    <StudentRoute>
                        <StudentInternshipDetails />
                    </StudentRoute>
                </ProtectedRoute>
            }
        />

        <Route path="/applications" element={<MyApplications />} />

        <Route path="/documents" element={<ProtectedRoute><StudentRoute><Documents /></StudentRoute></ProtectedRoute>} />

        <Route
    path="/admin/dashboard"
    element={
        <ProtectedRoute>
            <AdminRoute>
                <AdminDashboard />
            </AdminRoute>
        </ProtectedRoute>
    }
/>

        <Route path="/admin/internships" element={<ManageInternships />} />

        <Route path="/admin/applications" element={<ManageApplications />} />

        <Route path="/profile" element={<Profile />} />

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/instructor/login" element={<InstructorLogin />} />

        <Route
            path="/instructor/dashboard"
            element={
                <ProtectedRoute>
                    <InstructorRoute>
                        <InstructorDashboard />
                    </InstructorRoute>
                </ProtectedRoute>
            }
        />

        <Route
    path="/settings"
    element={
        <ProtectedRoute>
            <StudentRoute>
                <Settings />
            </StudentRoute>
        </ProtectedRoute>
    }
/>

    <Route path="/routes/ProtectedRoute" element={<ProtectedRoute />} />

    <Route path="/routes/StudentRoute" element={<StudentRoute />} />

    <Route path="/routes/AdminRoute" element={<AdminRoute />} />

    <Route path="/pages/student/Settings" element={<Settings />} />

    <Route
    path="/admin/students"
    element={
        <ProtectedRoute>
            <AdminRoute>
                <ManageStudents />
            </AdminRoute>
        </ProtectedRoute>
    }
/>

    <Route
    path="/admin/students/:id"
    element={
        <ProtectedRoute>
            <AdminRoute>
                <StudentDetails />
            </AdminRoute>
        </ProtectedRoute>
    }
/>

<Route
    path="/saved"
    element={
        <ProtectedRoute>
            <StudentRoute>
                <MySavedInternships />
            </StudentRoute>
        </ProtectedRoute>
    }
/>

<Route
    path="/notifications"
    element={
        <ProtectedRoute>
            <StudentRoute>
                <NotificationsPage />
            </StudentRoute>
        </ProtectedRoute>
    }
/>

<Route
    path="/admin/students"
    element={
        <ProtectedRoute>
            <AdminRoute>
                <ManageStudents />
            </AdminRoute>
        </ProtectedRoute>
    }
/>

<Route
    path="/admin/profile"
    element={
        <ProtectedRoute>
            <AdminRoute>
                <AdminProfile />
            </AdminRoute>
        </ProtectedRoute>
    }
/>

<Route
    path="/admin/settings"
    element={
        <ProtectedRoute>
            <AdminRoute>
                <AdminSettings />
            </AdminRoute>
        </ProtectedRoute>
    }
/>

<Route
    path="/admin/enrollment-controls"
    element={<ProtectedRoute><AdminRoute><EnrollmentControls /></AdminRoute></ProtectedRoute>}
/>

<Route path="/admin/document-templates" element={<ProtectedRoute><AdminRoute><DocumentTemplates /></AdminRoute></ProtectedRoute>} />
<Route path="/admin/topics" element={<ProtectedRoute><AdminRoute><TopicManagement /></AdminRoute></ProtectedRoute>} />

<Route path="/about" element={<About />} />

<Route path="/contact" element={<Contact />} />

<Route path="/support" element={<Support />} />

<Route path="*" element={<NotFound />} />

      </Routes>
    </BrowserRouter>
  </StrictMode>
);
