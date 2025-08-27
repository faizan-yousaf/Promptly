import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if Supabase is configured
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      console.log('Supabase not configured, returning empty sessions');
      return NextResponse.json({ sessions: [] });
    }

    const supabase = createClient();
    
    // Get chat sessions for the user
    const { data: sessions, error: sessionsError } = await supabase
      .from('chat_sessions')
      .select(`
        *,
        messages:chat_messages(*)
      `)
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (sessionsError) {
      console.error('Error fetching chat sessions:', sessionsError);
      return NextResponse.json({ error: 'Failed to fetch chat sessions' }, { status: 500 });
    }

    return NextResponse.json({ sessions: sessions || [] });
  } catch (error) {
    console.error('Error in GET /api/chat-sessions:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, messages } = body;

    // Check if Supabase is configured
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      console.log('Supabase not configured, creating local session');
      const localSession = {
        id: Date.now().toString(),
        user_id: userId,
        title: title || 'New Chat',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      return NextResponse.json({ session: localSession });
    }

    const supabase = createClient();
    
    // Create new chat session
    const { data: session, error: sessionError } = await supabase
      .from('chat_sessions')
      .insert({
        user_id: userId,
        title: title || 'New Chat',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (sessionError) {
      console.error('Error creating chat session:', sessionError);
      return NextResponse.json({ error: 'Failed to create chat session' }, { status: 500 });
    }

    // If messages are provided, save them
    if (messages && messages.length > 0) {
      const messageData = messages.map((msg: any) => ({
        session_id: session.id,
        user_id: userId,
        content: msg.content,
        is_user: msg.isUser,
        role: msg.role || null,
        format: msg.format || null,
        length: msg.length || null,
        tuning: msg.tuning || null,
        created_at: new Date().toISOString()
      }));

      const { error: messagesError } = await supabase
        .from('chat_messages')
        .insert(messageData);

      if (messagesError) {
        console.error('Error saving messages:', messagesError);
        // Don't fail the entire request if messages fail to save
      }
    }

    return NextResponse.json({ session });
  } catch (error) {
    console.error('Error in POST /api/chat-sessions:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
