import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';

const SellerDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('Smartphones');
  const [model, setModel] = useState('');
  const [price, setPrice] = useState('');
  const [condition, setCondition] = useState('Good');
  const [age, setAge] = useState('');
  const [location, setLocation] = useState('');
  const [image, setImage] = useState(''); // Simple text URL for now
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'seller') {
      navigate('/login');
      return;
    }

    const fetchMyProducts = async () => {
      try {
        // Since we don't have a dedicated "my products" route yet, 
        // we fetch all and filter client side for simplicity in this iteration.
        // A dedicated backend route /api/products/myproducts would be better.
        const { data } = await axios.get('http://localhost:5001/api/products');
        const myProducts = data.products.filter(p => p.seller && p.seller._id === user._id);
        setProducts(myProducts);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    
    fetchMyProducts();
  }, [user, navigate]);

  const submitHandler = async (e) => {
    e.preventDefault();
    setCreateLoading(true);
    setCreateError('');

    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
      };

      const newProduct = {
        title,
        description,
        brand,
        category,
        model,
        price: Number(price),
        condition,
        age,
        location,
        images: image ? [image] : [],
      };

      const { data } = await axios.post('http://localhost:5001/api/products', newProduct, config);
      
      setProducts([data, ...products]);
      
      // Reset form
      setTitle('');
      setDescription('');
      setBrand('');
      setModel('');
      setPrice('');
      setAge('');
      setLocation('');
      setImage('');
      
    } catch (err) {
      setCreateError(err.response && err.response.data.message ? err.response.data.message : err.message);
    } finally {
      setCreateLoading(false);
    }
  };

  const deleteHandler = async (id) => {
    if (window.confirm('Are you sure you want to delete this listing?')) {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        };
        await axios.delete(`http://localhost:5001/api/products/${id}`, config);
        setProducts(products.filter(p => p._id !== id));
      } catch (err) {
        alert(err.response && err.response.data.message ? err.response.data.message : err.message);
      }
    }
  };

  const toggleStatusHandler = async (id, currentStatus) => {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
      };
      const newStatus = currentStatus === 'Available' ? 'Sold' : 'Available';
      const { data } = await axios.put(`http://localhost:5001/api/products/${id}`, { status: newStatus }, config);
      setProducts(products.map(p => p._id === id ? data : p));
    } catch (err) {
      alert(err.response && err.response.data.message ? err.response.data.message : err.message);
    }
  };

  if (loading) return <div className="text-center p-10">Loading Dashboard...</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Seller Dashboard</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Add Product Form */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-100 dark:border-gray-700 sticky top-24">
            <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white border-b pb-2 dark:border-gray-700">Add New Listing</h2>
            
            {createError && <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">{createError}</div>}
            
            <form onSubmit={submitHandler} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
                <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-purple-500" placeholder="e.g. iPhone 13 Pro Max 256GB" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price ($)</label>
                  <input type="number" required min="0" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                    <option>Smartphones</option>
                    <option>Laptops</option>
                    <option>Cameras</option>
                    <option>Gaming</option>
                    <option>Accessories</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Brand</label>
                  <input type="text" required value={brand} onChange={(e) => setBrand(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="Apple" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Model</label>
                  <input type="text" required value={model} onChange={(e) => setModel(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="iPhone 13" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Condition</label>
                  <select value={condition} onChange={(e) => setCondition(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                    <option>Like New</option>
                    <option>Good</option>
                    <option>Fair</option>
                    <option>Poor</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Age</label>
                  <input type="text" required value={age} onChange={(e) => setAge(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="1 year" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Location</label>
                <input type="text" required value={location} onChange={(e) => setLocation(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="New York, NY" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Image URL</label>
                <input type="url" value={image} onChange={(e) => setImage(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="https://example.com/image.jpg" />
                <p className="text-xs text-gray-500 mt-1">Paste a public image URL for now.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                <textarea required value={description} onChange={(e) => setDescription(e.target.value)} rows="3" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"></textarea>
              </div>

              <button type="submit" disabled={createLoading} className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded transition">
                {createLoading ? 'Publishing...' : 'Publish Listing'}
              </button>
            </form>
          </div>
        </div>

        {/* My Listings */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-100 dark:border-gray-700 min-h-full">
            <h2 className="text-xl font-bold mb-6 text-gray-900 dark:text-white border-b pb-2 dark:border-gray-700">My Listings ({products.length})</h2>
            
            {error && <div className="text-red-500 mb-4">{error}</div>}
            
            {products.length === 0 ? (
              <div className="text-center py-12 text-gray-500">You haven't posted any items yet.</div>
            ) : (
              <div className="space-y-4">
                {products.map(product => (
                  <div key={product._id} className="flex flex-col sm:flex-row gap-4 border dark:border-gray-700 rounded-lg p-4 hover:shadow-sm transition">
                    <div className="w-full sm:w-32 h-32 bg-gray-100 dark:bg-gray-700 rounded-md overflow-hidden shrink-0">
                      {product.images && product.images[0] ? (
                        <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="flex items-center justify-center h-full text-xs text-gray-400">No Image</div>
                      )}
                    </div>
                    <div className="flex-grow flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start">
                          <h3 className="font-bold text-lg text-gray-900 dark:text-white line-clamp-1">{product.title}</h3>
                          <span className={`text-xs font-bold px-2 py-1 rounded-full ${product.status === 'Available' ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}`}>
                            {product.status}
                          </span>
                        </div>
                        <p className="text-purple-600 font-bold mt-1">${product.price}</p>
                        <p className="text-sm text-gray-500 mt-2 line-clamp-2">{product.description}</p>
                      </div>
                      <div className="flex justify-end gap-2 mt-4 flex-wrap">
                        <button 
                          onClick={() => toggleStatusHandler(product._id, product.status)}
                          className={`px-3 py-1 text-sm rounded transition ${product.status === 'Available' ? 'bg-yellow-100 hover:bg-yellow-200 text-yellow-800' : 'bg-green-100 hover:bg-green-200 text-green-800'}`}
                        >
                          Mark as {product.status === 'Available' ? 'Sold' : 'Available'}
                        </button>
                        <button className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded transition">
                          Edit
                        </button>
                        <button 
                          onClick={() => deleteHandler(product._id)}
                          className="px-3 py-1 text-sm bg-red-100 hover:bg-red-200 text-red-700 rounded transition"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerDashboard;
