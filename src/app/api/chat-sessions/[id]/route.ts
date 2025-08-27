import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs';
import { createClient } from '@/lib/supabase/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    
    // Check if Supabase is configured
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      console.log('Supabase not configured, returning empty session');
      return NextResponse.json({ session: null });
    }

    const supabase = createClient();
    
    // Get specific chat session with messages
    const { data: session, error: sessionError } = await supabase
      .from('chat_sessions')
      .select(`
        *,
        messages:chat_messages(*)
      `)
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (sessionError) {
      console.error('Error fetching chat session:', sessionError);
      return NextResponse.json({ error: 'Chat session not found' }, { status: 404 });
    }

    return NextResponse.json({ session });
  } catch (error) {
    console.error('Error in GET /api/chat-sessions/[id]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, messages } = body;
    const { id } = await params;

    // Check if Supabase is configured
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      console.log('Supabase not configured, returning success for local session');
      return NextResponse.json({ 
        session: {
          id: id,
          title: title,
          updated_at: new Date().toISOString()
        }
      });
    }

    const supabase = createClient();
    
    // Update chat session
    const { data: session, error: sessionError } = await supabase
      .from('chat_sessions')
      .update({
        title: title,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (sessionError) {
      console.error('Error updating chat session:', sessionError);
      return NextResponse.json({ error: 'Failed to update chat session' }, { status: 500 });
    }

    // If messages are provided, update them
    if (messages && messages.length > 0) {
      // First, delete existing messages for this session
      await supabase
        .from('chat_messages')
        .delete()
        .eq('session_id', id);

      // Then insert new messages
      const messageData = messages.map((msg: any) => ({
        session_id: id,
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
        console.error('Error updating messages:', messagesError);
        // Don't fail the entire request if messages fail to update
      }
    }

    return NextResponse.json({ session });
  } catch (error) {
    console.error('Error in PUT /api/chat-sessions/[id]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    
    // Check if Supabase is configured
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      console.log('Supabase not configured, returning success for local session deletion');
      return NextResponse.json({ success: true });
    }

    const supabase = createClient();
    
    // Delete messages first (due to foreign key constraint)
    const { error: messagesError } = await supabase
      .from('chat_messages')
      .delete()
      .eq('session_id', id)
      .eq('user_id', userId);

    if (messagesError) {
      console.error('Error deleting messages:', messagesError);
      return NextResponse.json({ error: 'Failed to delete messages' }, { status: 500 });
    }

    // Delete chat session
    const { error: sessionError } = await supabase
      .from('chat_sessions')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (sessionError) {
      console.error('Error deleting chat session:', sessionError);
      return NextResponse.json({ error: 'Failed to delete chat session' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in DELETE /api/chat-sessions/[id]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
