import { useState, useEffect, useCallback } from 'react';
import { useUser } from '@clerk/nextjs';

// Frontend types that match the UI
export interface ChatMessage {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
  role?: string;
  format?: string;
  length?: string;
  tuning?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
  lastMessage: Date;
}

// Local storage key for chat sessions
const getStorageKey = (userId: string) => `promptly_chat_sessions_${userId}`;

export function useChatSessions() {
  const { user } = useUser();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load sessions from localStorage
  const loadSessions = useCallback(async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      setError(null);
      
      const storageKey = getStorageKey(user.id);
      const storedSessions = localStorage.getItem(storageKey);
      
      if (storedSessions) {
        const parsedSessions = JSON.parse(storedSessions).map((session: any) => ({
          ...session,
          createdAt: new Date(session.createdAt),
          lastMessage: new Date(session.lastMessage),
          messages: session.messages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp)
          }))
        }));
        setSessions(parsedSessions);
      } else {
        setSessions([]);
      }
    } catch (err) {
      console.error('Error loading sessions:', err);
      setError(err instanceof Error ? err.message : 'Failed to load sessions');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Save sessions to localStorage
  const saveSessions = useCallback((newSessions: ChatSession[]) => {
    if (!user?.id) return;
    
    try {
      const storageKey = getStorageKey(user.id);
      localStorage.setItem(storageKey, JSON.stringify(newSessions));
    } catch (err) {
      console.error('Error saving sessions:', err);
    }
  }, [user?.id]);

  // Load a specific session
  const loadSession = useCallback(async (sessionId: string) => {
    if (!user?.id) return;

    try {
      setError(null);
      
      const session = sessions.find(s => s.id === sessionId);
      if (session) {
        setCurrentSession(session);
        return session;
      }
      return null;
    } catch (err) {
      console.error('Error loading session:', err);
      setError(err instanceof Error ? err.message : 'Failed to load session');
      return null;
    }
  }, [user?.id, sessions]);

  // Create a new session
  const createSession = useCallback(async (title: string = 'New Chat') => {
    if (!user?.id) return null;

    try {
      setError(null);
      
      const newSession: ChatSession = {
        id: Date.now().toString(),
        title,
        messages: [],
        createdAt: new Date(),
        lastMessage: new Date(),
      };
      
      const updatedSessions = [newSession, ...sessions];
      setSessions(updatedSessions);
      setCurrentSession(newSession);
      saveSessions(updatedSessions);
      
      return newSession;
    } catch (err) {
      console.error('Error creating session:', err);
      setError(err instanceof Error ? err.message : 'Failed to create session');
      return null;
    }
  }, [user?.id, sessions, saveSessions]);

  // Update session title
  const updateSessionTitle = useCallback(async (sessionId: string, title: string) => {
    if (!user?.id) return;

    try {
      setError(null);
      
      const updatedSessions = sessions.map(s => 
        s.id === sessionId ? { ...s, title } : s
      );
      
      setSessions(updatedSessions);
      saveSessions(updatedSessions);
      
      if (currentSession?.id === sessionId) {
        setCurrentSession(prev => prev ? { ...prev, title } : null);
      }
    } catch (err) {
      console.error('Error updating session:', err);
      setError(err instanceof Error ? err.message : 'Failed to update session');
    }
  }, [user?.id, sessions, currentSession?.id, saveSessions]);

  // Delete a session
  const deleteSession = useCallback(async (sessionId: string) => {
    if (!user?.id) return;

    try {
      setError(null);
      
      const updatedSessions = sessions.filter(s => s.id !== sessionId);
      setSessions(updatedSessions);
      saveSessions(updatedSessions);
      
      if (currentSession?.id === sessionId) {
        setCurrentSession(null);
      }
    } catch (err) {
      console.error('Error deleting session:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete session');
    }
  }, [user?.id, sessions, currentSession?.id, saveSessions]);

  // Add a message to the current session
  const addMessage = useCallback(async (message: ChatMessage) => {
    if (!user?.id || !currentSession) return;

    try {
      setError(null);
      
      const updatedSession = {
        ...currentSession,
        messages: [...currentSession.messages, message],
        lastMessage: new Date(),
      };
      
      const updatedSessions = sessions.map(s => 
        s.id === currentSession.id ? updatedSession : s
      );
      
      setCurrentSession(updatedSession);
      setSessions(updatedSessions);
      saveSessions(updatedSessions);
    } catch (err) {
      console.error('Error adding message:', err);
      setError(err instanceof Error ? err.message : 'Failed to save message');
    }
  }, [user?.id, currentSession, sessions, saveSessions]);

  // Update all messages in a session
  const updateSessionMessages = useCallback(async (sessionId: string, messages: ChatMessage[]) => {
    if (!user?.id) return;

    try {
      setError(null);
      
      const updatedSession = {
        ...currentSession!,
        messages,
        lastMessage: new Date(),
      };
      
      const updatedSessions = sessions.map(s => 
        s.id === sessionId ? updatedSession : s
      );
      
      setCurrentSession(updatedSession);
      setSessions(updatedSessions);
      saveSessions(updatedSessions);
    } catch (err) {
      console.error('Error updating messages:', err);
      setError(err instanceof Error ? err.message : 'Failed to update messages');
    }
  }, [user?.id, currentSession, sessions, saveSessions]);

  // Load sessions on mount and when user changes
  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  return {
    sessions,
    currentSession,
    loading,
    error,
    createSession,
    loadSession,
    updateSessionTitle,
    deleteSession,
    addMessage,
    updateSessionMessages,
    setCurrentSession,
    refreshSessions: loadSessions,
  };
}
