import { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, login } = useContext(AuthContext);
  
  const [product, setProduct] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Review state
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await axios.get(`http://localhost:5001/api/products/${id}`);
        setProduct(data);
        setLoading(false);
      } catch (err) {
        setError(err.response && err.response.data.message ? err.response.data.message : err.message);
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, reviewSuccess]);

  const submitReviewHandler = async (e) => {
    e.preventDefault();
    setReviewLoading(true);
    setReviewError('');
    setReviewSuccess(false);
    
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
      };

      await axios.post(
        `http://localhost:5001/api/products/${id}/reviews`,
        { rating, comment },
        config
      );

      setReviewSuccess(true);
      setRating(0);
      setComment('');
    } catch (err) {
      setReviewError(err.response && err.response.data.message ? err.response.data.message : err.message);
    } finally {
      setReviewLoading(false);
    }
  };

  const handleContactSeller = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
      };

      await axios.post(
        'http://localhost:5001/api/messages',
        {
          receiverId: product.seller._id,
          productId: product._id,
          text: `Hi ${product.seller.name}, I am interested in your ${product.title}. Is it still available?`,
        },
        config
      );
      
      navigate('/inbox');
    } catch (err) {
      alert('Error initiating chat: ' + (err.response && err.response.data.message ? err.response.data.message : err.message));
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 mt-8 text-center">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative inline-block">
          {error}
        </div>
        <div className="mt-4">
          <Link to="/" className="text-purple-600 hover:text-purple-800 font-medium">&larr; Back to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <Link to="/" className="text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 font-medium mb-6 inline-block">
        &larr; Back to Search
      </Link>
      
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-700">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          {/* Product Image Section */}
          <div className="bg-gray-100 dark:bg-gray-700 p-8 flex items-center justify-center min-h-[400px]">
            {product.images && product.images.length > 0 ? (
              <img src={product.images[0]} alt={product.title} className="max-w-full max-h-[500px] object-contain rounded-lg shadow-md" />
            ) : (
              <div className="text-gray-400 dark:text-gray-500 text-2xl font-semibold">No Image Available</div>
            )}
          </div>
          
          {/* Product Details Section */}
          <div className="p-8 lg:p-10 flex flex-col">
            <div className="mb-2">
              <span className="bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                {product.category}
              </span>
              <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">
                {product.brand}
              </span>
            </div>
            
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mt-2 mb-4 leading-tight">
              {product.title}
            </h1>
            
            <div className="flex items-baseline gap-4 mb-6 pb-6 border-b border-gray-200 dark:border-gray-700">
              <span className="text-4xl font-extrabold text-gray-900 dark:text-white">
                ${product.price?.toLocaleString()}
              </span>
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${product.status === 'Available' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}`}>
                {product.status}
              </span>
              
              {user && (
                <button 
                  onClick={async () => {
                    try {
                      const config = { headers: { Authorization: `Bearer ${user.token}` } };
                      const { data } = await axios.post('http://localhost:5001/api/users/wishlist', { productId: product._id }, config);
                      const updatedUser = { ...user, wishlist: data.map(p => p._id || p) };
                      login(updatedUser); // Update global context
                    } catch (err) { alert(err.message); }
                  }}
                  className="ml-auto flex items-center justify-center p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-red-500 transition"
                  title="Toggle Wishlist"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${user?.wishlist?.includes(product._id) ? 'text-red-500 fill-current' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </button>
              )}
            </div>
            
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Description</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-8 bg-gray-50 dark:bg-gray-700/50 p-4 rounded-xl">
              <div>
                <span className="block text-xs text-gray-500 dark:text-gray-400 uppercase">Condition</span>
                <span className="font-medium text-gray-900 dark:text-white">{product.condition}</span>
              </div>
              <div>
                <span className="block text-xs text-gray-500 dark:text-gray-400 uppercase">Age</span>
                <span className="font-medium text-gray-900 dark:text-white">{product.age}</span>
              </div>
              <div>
                <span className="block text-xs text-gray-500 dark:text-gray-400 uppercase">Model</span>
                <span className="font-medium text-gray-900 dark:text-white">{product.model}</span>
              </div>
              <div>
                <span className="block text-xs text-gray-500 dark:text-gray-400 uppercase">Location</span>
                <span className="font-medium text-gray-900 dark:text-white flex items-center gap-1">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {product.location}
                </span>
              </div>
            </div>
            
            <div className="mt-auto pt-6 border-t border-gray-200 dark:border-gray-700 flex flex-col gap-4">
              <div className="flex items-center justify-between bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 p-4 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300 rounded-full flex items-center justify-center font-bold text-xl">
                    {product.seller?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 m-0">Listed by</p>
                    <p className="font-bold text-gray-900 dark:text-white m-0">{product.seller?.name}</p>
                  </div>
                </div>
              </div>
              
              <button 
                onClick={handleContactSeller}
                disabled={product.status !== 'Available'}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 px-6 rounded-xl shadow-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 text-lg"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                {product.status === 'Available' ? 'Contact Seller to Buy' : 'Sold Out'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-12 bg-white dark:bg-gray-800 rounded-2xl shadow-md p-8 border border-gray-100 dark:border-gray-700">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Reviews</h2>
        {product.reviews && product.reviews.length === 0 && (
          <div className="text-gray-500 dark:text-gray-400 italic mb-6">No reviews yet.</div>
        )}
        
        <div className="space-y-6 mb-8">
          {product.reviews && product.reviews.map((review) => (
            <div key={review._id} className="border-b border-gray-200 dark:border-gray-700 pb-6">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-bold text-gray-900 dark:text-white">{review.name}</span>
                <span className="text-yellow-500 flex items-center">
                  {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                </span>
              </div>
              <p className="text-gray-600 dark:text-gray-300">{review.comment}</p>
              <p className="text-xs text-gray-400 mt-2">{review.createdAt.substring(0, 10)}</p>
            </div>
          ))}
        </div>

        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Write a Customer Review</h3>
          {user ? (
            user.role === 'buyer' && product.seller?._id !== user._id ? (
              <form onSubmit={submitReviewHandler} className="max-w-2xl">
                <div className="mb-4">
                  <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Rating</label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                    className="shadow-sm border rounded w-full py-2 px-3 text-gray-700 dark:text-white dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  >
                    <option value="">Select...</option>
                    <option value="1">1 - Poor</option>
                    <option value="2">2 - Fair</option>
                    <option value="3">3 - Good</option>
                    <option value="4">4 - Very Good</option>
                    <option value="5">5 - Excellent</option>
                  </select>
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Comment</label>
                  <textarea
                    row="3"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="shadow-sm border rounded w-full py-2 px-3 text-gray-700 dark:text-white dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  ></textarea>
                </div>
                {reviewError && <div className="text-red-500 text-sm mb-4">{reviewError}</div>}
                {reviewSuccess && <div className="text-green-500 text-sm mb-4">Review submitted successfully!</div>}
                <button
                  type="submit"
                  disabled={reviewLoading}
                  className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-6 rounded focus:outline-none focus:shadow-outline transition duration-150 disabled:opacity-50"
                >
                  {reviewLoading ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            ) : (
              <p className="text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
                {product.seller?._id === user._id ? "You cannot review your own product." : "Only customers can write reviews."}
              </p>
            )
          ) : (
            <p className="text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
              Please <Link to="/login" className="text-purple-600 hover:underline font-bold">sign in</Link> to write a review.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
