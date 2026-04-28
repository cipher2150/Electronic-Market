import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ProductDetails from './pages/ProductDetails';
import SellerDashboard from './pages/SellerDashboard';
import Inbox from './pages/Inbox';
import Wishlist from './pages/Wishlist';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';

function App() {
  return (
    <div className="min-h-screen flex flex-col font-sans bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      <Navbar />
      
      <main className="flex-grow p-4 md:p-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/seller/dashboard" element={<SellerDashboard />} />
          <Route path="/inbox" element={<Inbox />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </main>

      <footer className="p-6 text-center text-sm text-gray-500 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
        &copy; {new Date().getFullYear()} chorBazzar. All rights reserved. Built with ❤️.
      </footer>
    </div>
  );
}

export default App;
