import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';

const Wishlist = () => {
  const { user, login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [wishlist, setWishlist] = useState([]);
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
        setWishlist(data.wishlist || []);
        
        // update local user state with populated wishlist for convenience
        const updatedUser = { ...user, wishlist: data.wishlist.map(p => p._id || p) };
        login(updatedUser);
        
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    
    fetchProfile();
  }, [navigate]);

  const removeWishlistHandler = async (productId) => {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
      };

      const { data } = await axios.post(
        'http://localhost:5001/api/users/wishlist',
        { productId },
        config
      );
      
      const updatedUser = { ...user, wishlist: data.map(p => p._id || p) };
      login(updatedUser);
      
      // Remove from local display
      setWishlist(wishlist.filter(item => item._id !== productId));
    } catch (err) {
      alert(err.response && err.response.data.message ? err.response.data.message : err.message);
    }
  };

  if (loading) return <div className="text-center mt-20">Loading Wishlist...</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">My Wishlist</h1>
      
      {error && <div className="text-red-500 mb-4">{error}</div>}
      
      {wishlist.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 dark:bg-gray-800 rounded-xl">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <h2 className="text-xl font-medium text-gray-700 dark:text-gray-300">Your wishlist is empty</h2>
          <p className="mt-2 text-gray-500">Save items you like to view them later.</p>
          <Link to="/" className="mt-4 inline-block bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {wishlist.map((product) => (
            <div key={product._id} className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 flex flex-col h-full border border-gray-100 dark:border-gray-700 relative">
              
              <button 
                onClick={() => removeWishlistHandler(product._id)}
                className="absolute top-2 right-2 z-10 bg-white dark:bg-gray-800 p-2 rounded-full shadow-md text-red-500 hover:text-red-700 hover:bg-red-50 transition"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                </svg>
              </button>

              <Link to={`/product/${product._id}`} className="block h-48 bg-gray-200 dark:bg-gray-700 overflow-hidden relative">
                {product.images && product.images.length > 0 ? (
                  <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">No Image</div>
                )}
                <div className="absolute top-2 left-2 bg-white/80 dark:bg-black/50 backdrop-blur-sm px-2 py-1 rounded text-xs font-semibold text-gray-800 dark:text-gray-200 shadow-sm">
                  {product.condition}
                </div>
              </Link>
              <div className="p-4 flex flex-col flex-grow">
                <div className="text-xs text-purple-600 dark:text-purple-400 font-semibold uppercase tracking-wider mb-1">
                  {product.category} &bull; {product.brand}
                </div>
                <Link to={`/product/${product._id}`} className="block mt-1 flex-grow">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-2 hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                    {product.title}
                  </h3>
                </Link>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xl font-bold text-gray-900 dark:text-white">
                    ${product.price?.toLocaleString()}
                  </span>
                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${product.status === 'Available' ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}`}>
                    {product.status}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
