import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchProfile = async () => {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        };
        const { data } = await axios.get('http://localhost:5001/api/users/profile', config);
        setProfile(data);
        setLoading(false);
      } catch (err) {
        setError(err.response && err.response.data.message ? err.response.data.message : err.message);
        setLoading(false);
      }
    };
    
    fetchProfile();
  }, [user, navigate]);

  if (loading) return <div className="text-center p-20">Loading Profile...</div>;

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-700">
        <div className="bg-gradient-to-r from-purple-500 to-indigo-600 h-32 sm:h-48 relative">
          <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2">
            <div className="w-32 h-32 rounded-full border-4 border-white dark:border-gray-800 bg-purple-100 text-purple-600 flex items-center justify-center text-5xl font-bold shadow-lg">
              {profile?.name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>
        
        <div className="pt-20 pb-8 px-6 text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{profile?.name}</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-6">{profile?.email}</p>
          
          <div className="inline-flex items-center justify-center space-x-2 bg-gray-100 dark:bg-gray-700 rounded-full px-4 py-2 mb-8">
            <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Account Type:</span>
            <span className={`text-sm font-bold uppercase tracking-wider ${profile?.role === 'admin' ? 'text-red-500' : profile?.role === 'seller' ? 'text-blue-500' : 'text-green-500'}`}>
              {profile?.role}
            </span>
          </div>
          
          {error && <div className="text-red-500 text-sm mb-4">{error}</div>}
          
          <div className="grid grid-cols-2 gap-4 max-w-md mx-auto text-left">
            <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-xl">
              <p className="text-sm text-gray-500 dark:text-gray-400">Wishlist Items</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{profile?.wishlist?.length || 0}</p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-xl">
              <p className="text-sm text-gray-500 dark:text-gray-400">Member Since</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">
                {profile && profile._id ? new Date(parseInt(profile._id.substring(0, 8), 16) * 1000).toLocaleDateString() : 'Unknown'}
              </p>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default Profile;
