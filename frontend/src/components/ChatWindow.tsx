import { useEffect, useState, useRef } from 'react';
import echo, { syncEchoAuth } from '../lib/echo';
import { useMessages } from '../hooks/useMessages';
import type { Message } from '../hooks/useMessages';
import { Send, Loader2 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

interface ChatWindowProps {
    bookingId: number;
    currentUserId: number;
}

export const ChatWindow = ({ bookingId, currentUserId }: ChatWindowProps) => {
    const { messages, isLoading, sendMessage } = useMessages(bookingId);
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const queryClient = useQueryClient();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        // Sync the Sanctum token into Echo headers before subscribing
        syncEchoAuth();

        // Listen for real-time messages on private channel
        const channel = echo.private(`chat.${bookingId}`);

        console.log(`Subscribing to chat.${bookingId}`);

        channel.listen('.message.sent', (e: { message: Message }) => {
            console.log('New message received:', e.message);
            queryClient.setQueryData(['messages', bookingId], (old: Message[] = []) => {
                const incoming = e.message;
                if (old.find(m => m.id === incoming.id)) return old;
                return [...old, incoming];
            });
        });

        return () => {
            echo.leave(`chat.${bookingId}`);
        };
    }, [bookingId, queryClient]);

    const handleSend = () => {
        if (!newMessage.trim()) return;

        sendMessage.mutate(newMessage, {
            onSuccess: () => {
                setNewMessage('');
            }
        });
    };

    if (isLoading) {
        return <div className="flex justify-center p-4"><Loader2 className="animate-spin" /></div>;
    }

    return (
        <div className="flex flex-col h-[500px] bg-white border border-gray-200 rounded-xl shadow-sm">
            <div className="p-4 border-b border-gray-100 font-semibold text-gray-700">
                Chat Session
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages?.map((msg) => {
                    const isOwn = msg.sender_id === currentUserId;
                    return (
                        <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[70%] rounded-lg p-3 ${isOwn
                                ? 'bg-teal-600 text-white rounded-br-none'
                                : 'bg-gray-100 text-gray-800 rounded-bl-none'
                                }`}>
                                {!isOwn && msg.sender && (
                                    <p className="text-xs font-bold mb-1 opacity-80">{msg.sender.name}</p>
                                )}
                                <p className="text-sm">{msg.content}</p>
                                <span className="text-xs opacity-70 block mt-1 text-right">
                                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t border-gray-100 flex gap-2">
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Type a message..."
                    className="flex-1 border border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <button
                    onClick={handleSend}
                    disabled={sendMessage.isPending || !newMessage.trim()}
                    className="bg-teal-600 text-white p-2 rounded-lg hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    {sendMessage.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </button>
            </div>
        </div>
    );
};
