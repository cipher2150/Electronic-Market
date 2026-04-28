import { useState, useEffect, useContext, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import io from 'socket.io-client';
import AuthContext from '../context/AuthContext';

const ENDPOINT = 'http://localhost:5001';
var socket, selectedChatCompare;

const Inbox = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [conversations, setConversations] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [socketConnected, setSocketConnected] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    socket = io(ENDPOINT);
    socket.emit('setup', user);
    socket.on('connected', () => setSocketConnected(true));
    
    return () => {
      socket.disconnect();
    };
  }, [user, navigate]);

  useEffect(() => {
    fetchConversations();
  }, [user]);

  const fetchConversations = async () => {
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };
      const { data } = await axios.get('http://localhost:5001/api/messages/conversations', config);
      setConversations(data);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  const fetchMessages = async (chat) => {
    if (!chat) return;

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };
      const { data } = await axios.get(`http://localhost:5001/api/messages/${chat.conversationId}`, config);
      setMessages(data);
      socket.emit('join chat', chat.conversationId);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (selectedChat) {
      fetchMessages(selectedChat);
      selectedChatCompare = selectedChat;
    }
  }, [selectedChat]);

  useEffect(() => {
    socket.on('message recieved', (newMessageRecieved) => {
      if (!selectedChatCompare || selectedChatCompare.conversationId !== newMessageRecieved.conversationId) {
        // give notification or refresh conversations
        fetchConversations();
      } else {
        setMessages([...messages, newMessageRecieved]);
      }
    });
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e) => {
    if (e.key === 'Enter' && newMessage) {
      e.preventDefault();
      try {
        const config = {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.token}`,
          },
        };
        
        setNewMessage('');
        
        // determine receiver
        const receiverId = selectedChat.sender._id === user._id ? selectedChat.receiver._id : selectedChat.sender._id;
        
        const { data } = await axios.post('http://localhost:5001/api/messages', {
          receiverId,
          productId: selectedChat.product._id,
          text: newMessage,
        }, config);
        
        socket.emit('new message', data);
        setMessages([...messages, data]);
      } catch (error) {
        console.error(error);
      }
    }
  };

  if (loading) return <div className="text-center mt-20">Loading messages...</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl h-[80vh]">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 h-full flex overflow-hidden">
        
        {/* Conversations List Sidebar */}
        <div className="w-1/3 border-r border-gray-200 dark:border-gray-700 flex flex-col">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">Inbox</h2>
          </div>
          <div className="flex-grow overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="p-6 text-center text-gray-500">No messages yet.</div>
            ) : (
              conversations.map((chat) => {
                const otherUser = chat.sender._id === user._id ? chat.receiver : chat.sender;
                return (
                  <div 
                    key={chat.conversationId}
                    onClick={() => setSelectedChat(chat)}
                    className={`p-4 border-b border-gray-100 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition ${selectedChat?.conversationId === chat.conversationId ? 'bg-purple-50 dark:bg-purple-900/20' : ''}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300 rounded-full flex items-center justify-center font-bold">
                        {otherUser?.name?.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-grow overflow-hidden">
                        <div className="flex justify-between items-baseline">
                          <h4 className="font-semibold text-gray-900 dark:text-gray-100 truncate">{otherUser?.name}</h4>
                        </div>
                        <p className="text-xs text-purple-600 dark:text-purple-400 font-medium truncate">{chat.product?.title}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 truncate mt-1">{chat.text}</p>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Active Chat Area */}
        <div className="w-2/3 flex flex-col bg-gray-50 dark:bg-gray-900">
          {selectedChat ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex justify-between items-center shadow-sm z-10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300 rounded-full flex items-center justify-center font-bold">
                    {(selectedChat.sender._id === user._id ? selectedChat.receiver.name : selectedChat.sender.name).charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-gray-100">
                      {selectedChat.sender._id === user._id ? selectedChat.receiver.name : selectedChat.sender.name}
                    </h3>
                    <Link to={`/product/${selectedChat.product._id}`} className="text-xs text-purple-600 hover:text-purple-500 hover:underline">
                      {selectedChat.product.title}
                    </Link>
                  </div>
                </div>
              </div>
              
              {/* Messages Area */}
              <div className="flex-grow p-4 overflow-y-auto flex flex-col gap-3">
                {messages.map((m, i) => {
                  const isMine = m.sender._id === user._id;
                  return (
                    <div key={m._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[70%] rounded-2xl px-4 py-2 ${isMine ? 'bg-purple-600 text-white rounded-br-none' : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-bl-none'}`}>
                        <p>{m.text}</p>
                        <span className={`text-[10px] block text-right mt-1 ${isMine ? 'text-purple-200' : 'text-gray-400'}`}>
                          {new Date(m.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
              
              {/* Message Input */}
              <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                <input
                  type="text"
                  placeholder="Type a message and press Enter..."
                  className="w-full bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-full py-3 px-6 focus:outline-none focus:ring-2 focus:ring-purple-500 border border-transparent dark:border-gray-600"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={sendMessage}
                />
              </div>
            </>
          ) : (
            <div className="flex-grow flex items-center justify-center flex-col text-gray-500 dark:text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <h3 className="text-xl font-medium text-gray-700 dark:text-gray-300">Your Messages</h3>
              <p>Select a conversation to start chatting.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Inbox;
