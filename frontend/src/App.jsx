import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import EmployeeDetail from "./pages/EmployeeDetail";
import MyProfile from "./pages/MyProfile";
import Departments from "./pages/Departments";
import Designations from "./pages/Designations";
import Attendance from "./pages/Attendance";
import Leave from "./pages/Leave";
import Task from "./pages/Task";
import Payroll from "./pages/Payroll";
import Activity from "./pages/Activity";
import Screenshots from "./pages/Screenshots";
import Reports from "./pages/Reports";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#1e293b",
            color: "#fff",
            border: "1px solid #334155",
            borderRadius: "12px",
            fontSize: "12px",
          },
        }}
      />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="profile" element={<MyProfile />} />

          {/* Admin routes */}
          <Route
            path="employees"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <Employees />
              </ProtectedRoute>
            }
          />
          <Route
            path="employees/:id"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <EmployeeDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="departments"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <Departments />
              </ProtectedRoute>
            }
          />
          <Route
            path="designations"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <Designations />
              </ProtectedRoute>
            }
          />

          <Route path="attendance" element={<Attendance />} />
          <Route path="leave" element={<Leave />} />
          <Route path="task" element={<Task />} />

          <Route
            path="payroll"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <Payroll />
              </ProtectedRoute>
            }
          />
          <Route
            path="activity"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <Activity />
              </ProtectedRoute>
            }
          />
          <Route
            path="screenshots"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <Screenshots />
              </ProtectedRoute>
            }
          />
          <Route
            path="reports"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <Reports />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;