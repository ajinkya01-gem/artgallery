import "bootstrap/dist/css/bootstrap.min.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Signup from "./pages/auth/signup";
import Login from "./pages/auth/login";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Forgot from "./pages/forgot";
import VenueDashboard from "./pages/VenueDashboard";
import UserFilter from "./pages/UserFilter";
import Messenger from "./pages/messenger";
import LogOut from "./pages/auth/logout";
import AddVenue from "./pages/AddVenue";
import AddActivity from "./pages/AddActivity";
import ActivityFilter from "./pages/ActivityFilter";
import VenueFilter from "./pages/VenueFilter";
import { UserContextProvider } from "./pages/components/UserContext";

function App() {
  return (
    <UserContextProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot" element={<Forgot />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/Dashboard" element={<Navigate to="/dashboard" replace />} />
          <Route path="/venuedashboard" element={<VenueDashboard />} />
          <Route path="/addactivity" element={<AddActivity />} />
          <Route path="/addVenue" element={<AddVenue />} />
          <Route path="/UserFilter" element={<UserFilter />} />
          <Route path="/ActivityFilter" element={<ActivityFilter />} />
          <Route path="/VenueFilter" element={<VenueFilter />} />
          <Route path="/messenger" element={<Messenger />} />
          <Route path="/logout" element={<LogOut />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </UserContextProvider>
  );
}

export default App;
