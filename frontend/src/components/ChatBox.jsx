import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { Send, User as UserIcon } from 'lucide-react';

export default function ChatBox({ currentUser, chatPartnerId, chatPartnerName }) {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef(null);

    const fetchMessages = async () => {
        if (!chatPartnerId) return;
        try {
            const res = await api.get(`/messages/${chatPartnerId}`);
            setMessages(res.data);

            // Mark messages as read since we are viewing this chat
            try {
                await api.put(`/messages/read/${chatPartnerId}`);
            } catch (readErr) {
                console.error("Failed to mark messages as read", readErr);
            }
        } catch (err) {
            console.error("Failed to fetch messages", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setLoading(true);
        fetchMessages();

        // Simple polling for new messages every 3 seconds
        const intervalId = setInterval(fetchMessages, 3000);
        return () => clearInterval(intervalId);
    }, [chatPartnerId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !chatPartnerId) return;

        try {
            const payload = {
                receiverId: chatPartnerId.toString(),
                content: newMessage.trim()
            };
            const res = await api.post('/messages', payload);
            setMessages(prev => [...prev, res.data]);
            setNewMessage('');
        } catch (err) {
            console.error("Failed to send message", err);
        }
    };

    if (!chatPartnerId) {
        return (
            <div className="flex flex-col items-center justify-center h-96 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <p className="text-gray-500 font-medium">Please select a chat partner.</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-[600px] bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-secondary text-white flex items-center justify-center font-bold">
                    {chatPartnerName ? chatPartnerName.charAt(0).toUpperCase() : <UserIcon size={16} />}
                </div>
                <div>
                    <h3 className="font-bold text-gray-900">{chatPartnerName || 'Chat'}</h3>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/30">
                {loading && messages.length === 0 ? (
                    <div className="flex justify-center p-8">
                        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : messages.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-gray-500 font-medium">No messages yet. Start the conversation!</p>
                    </div>
                ) : (
                    messages.map((msg, idx) => {
                        const isMe = msg.senderId === currentUser?.id;
                        return (
                            <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[70%] rounded-2xl px-5 py-3 shadow-sm ${isMe
                                    ? 'bg-primary text-white rounded-br-sm'
                                    : 'bg-white border border-gray-100 text-gray-800 rounded-bl-sm'
                                    }`}>
                                    <p className="text-sm">{msg.content}</p>
                                    <span className={`text-[10px] mt-1 block ${isMe ? 'text-primary-100' : 'text-gray-400'}`}>
                                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-100 flex gap-2 items-center">
                <input
                    type="text"
                    placeholder="Type your message..."
                    className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                />
                <button
                    type="submit"
                    disabled={!newMessage.trim()}
                    className="p-3 bg-primary text-white rounded-xl hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    <Send size={18} />
                </button>
            </form>
        </div>
    );
}
