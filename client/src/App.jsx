import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './hooks/AuthContext';
import { ThemeProvider } from './hooks/ThemeContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ListingDetail from './pages/Listingdetail';
import CreateListing from './pages/Createlisting';
import MyListings from './pages/Mylistings';
import MyApplications from './pages/Myapplications';
import Agreements from './pages/Agreements';
import NotificationsPage from './pages/Notifications';
import OwnerApplications from './pages/OwnerApplications';
import Upgrade from './pages/Upgrade';
import SupportChatbot from './components/SupportChatbot';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="app-shell min-h-screen w-full text-gray-900 transition-colors dark:text-gray-100">
            <Navbar />
            <main className="w-full px-4 py-8 sm:px-6 lg:px-8">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/listing/:id" element={<ListingDetail />} />
                <Route path="/create-listing" element={<CreateListing />} />
                <Route path="/my-listings" element={<MyListings />} />
                <Route path="/my-applications" element={<MyApplications />} />
                <Route path="/owner-applications" element={<OwnerApplications />} />
                <Route path="/agreements" element={<Agreements />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/upgrade" element={<Upgrade />} />
              </Routes>
            </main>
            <SupportChatbot />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
