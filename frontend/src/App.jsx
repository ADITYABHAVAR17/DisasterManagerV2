import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ChatProvider } from "./contexts/ChatContext";
import Navigation from "./components/Navigation";
import ErrorBoundary from "./components/ErrorBoundary";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import ReportForm from "./components/ReportForm";
import AdminDashboard from "./pages/AdminDashboard";
import LiveMap from "./pages/LiveMap";
import VerifiedReportsMap from "./pages/VerifiedReportsMap";
import RealtimeMap from "./pages/RealtimeMap";
import LoginPage from "./pages/LoginPage";
import NotFound from "./pages/NotFound";
import NGOPortal from "./pages/NGOPortal";
import ChatPage from "./pages/ChatPage";

import FloatingChatbot from "./components/Chatbot/FloatingChatbot";

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ChatProvider>
          <Router>
            <div className="min-h-screen bg-gray-50">
              <Navigation />
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/report" element={<ReportForm />} />
                <Route path="/login" element={<LoginPage />} />
                
                {/* Chat Route */}
                <Route 
                  path="/chat" 
                  element={
                    <ErrorBoundary>
                      <ChatPage />
                    </ErrorBoundary>
                  } 
                />
                
                {/* NGO Portal Routes */}
              <Route 
                path="/ngo/*" 
                element={
                  
                    <NGOPortal />

                } 
              />
              
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <ErrorBoundary>
                      <AdminDashboard />
                    </ErrorBoundary>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/map"
                element={
                  <ErrorBoundary>
                    <LiveMap />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/verified-reports"
                element={
                  <ErrorBoundary>
                    <VerifiedReportsMap />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/realtime"
                element={
                  <ErrorBoundary>
                    <RealtimeMap />
                  </ErrorBoundary>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <FloatingChatbot />
          </div>
        </Router>
        </ChatProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
