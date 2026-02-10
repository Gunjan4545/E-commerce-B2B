import React, { createContext, useContext, useState, useEffect } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { useAuth } from './AuthContext';

const ChatContext = createContext();

export const useChat = () => useContext(ChatContext);

export const ChatProvider = ({ children }) => {
    const { user } = useAuth();
    const [stompClient, setStompClient] = useState(null);
    const [connected, setConnected] = useState(false);
    const [activeSubscriptions, setActiveSubscriptions] = useState({});

    // Connect to WebSocket when user logs in
    useEffect(() => {
        if (user && !connected) {
            connectWebSocket();
        }

        return () => {
            if (stompClient) {
                disconnectWebSocket();
            }
        };
    }, [user]);

    const connectWebSocket = () => {
        try {
            const socket = new SockJS('http://localhost:8080/ws');
            const client = new Client({
                webSocketFactory: () => socket,
                debug: (str) => console.log('[STOMP Debug]', str),
                reconnectDelay: 5000,
                heartbeatIncoming: 4000,
                heartbeatOutgoing: 4000,
                onConnect: () => {
                    console.log('✅ WebSocket Connected');
                    setConnected(true);
                },
                onDisconnect: () => {
                    console.log('❌ WebSocket Disconnected');
                    setConnected(false);
                },
                onStompError: (frame) => {
                    console.error('STOMP Error:', frame.headers['message']);
                    console.error('Details:', frame.body);
                },
            });

            client.activate();
            setStompClient(client);
        } catch (error) {
            console.error('WebSocket connection error:', error);
        }
    };

    const disconnectWebSocket = () => {
        if (stompClient) {
            stompClient.deactivate();
            setStompClient(null);
            setConnected(false);
            setActiveSubscriptions({});
        }
    };

    const subscribeToChat = (chatRoomId, onMessageReceived) => {
        if (!stompClient || !connected) {
            console.warn('Cannot subscribe: WebSocket not connected');
            return null;
        }

        // Unsubscribe from previous subscription if exists
        if (activeSubscriptions[chatRoomId]) {
            activeSubscriptions[chatRoomId].unsubscribe();
        }

        const subscription = stompClient.subscribe(
            `/topic/chat/${chatRoomId}`,
            (message) => {
                try {
                    const messageData = JSON.parse(message.body);
                    onMessageReceived(messageData);
                } catch (error) {
                    console.error('Error parsing message:', error);
                }
            }
        );

        setActiveSubscriptions((prev) => ({
            ...prev,
            [chatRoomId]: subscription,
        }));

        return subscription;
    };

    const unsubscribeFromChat = (chatRoomId) => {
        if (activeSubscriptions[chatRoomId]) {
            activeSubscriptions[chatRoomId].unsubscribe();
            setActiveSubscriptions((prev) => {
                const newSubs = { ...prev };
                delete newSubs[chatRoomId];
                return newSubs;
            });
        }
    };

    const sendMessage = (chatRoomId, message) => {
        if (!stompClient || !connected) {
            console.error('Cannot send message: WebSocket not connected');
            return false;
        }

        if (!user) {
            console.error('Cannot send message: User not logged in');
            return false;
        }

        const messageDto = {
            chatRoomId: chatRoomId,
            senderId: message.senderId || user.id, // Use explicit senderId if provided, else logged-in user ID
            senderRole: user.role.toUpperCase(),
            senderName: user.name,
            content: message.content,
            messageType: message.messageType || 'TEXT',
            timestamp: new Date().toISOString(), // Use ISO string which preserves UTC info
        };

        try {
            stompClient.publish({
                destination: `/app/chat.send/${chatRoomId}`,
                body: JSON.stringify(messageDto),
            });
            return true;
        } catch (error) {
            console.error('Error sending message:', error);
            return false;
        }
    };

    const sendTypingIndicator = (chatRoomId, isTyping) => {
        if (!stompClient || !connected) return;

        const indicator = {
            chatRoomId: chatRoomId,
            senderId: user.id, // Use consistent user.id
            senderName: user.name,
            isTyping: isTyping,
        };

        stompClient.publish({
            destination: `/app/chat.typing/${chatRoomId}`,
            body: JSON.stringify(indicator),
        });
    };

    const value = {
        connected,
        subscribeToChat,
        unsubscribeFromChat,
        sendMessage,
        sendTypingIndicator,
        reconnect: connectWebSocket,
    };

    return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};
