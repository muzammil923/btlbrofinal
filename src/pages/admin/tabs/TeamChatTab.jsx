import React, { useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { Send, MessageSquare, Users, ChevronLeft, Circle, Paperclip, Image as ImageIcon } from 'lucide-react';
import { getStaffUser, getToken, api as adminApi, uploadImage } from '../api.js';
import { useFeedback } from '../components/Feedback.jsx';
import { c, ui, radius, font } from '../theme.js';

export default function TeamChatTab() {
  const { toast, notify } = useFeedback();
  const [rooms, setRooms] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [actionMsg, setActionMsg] = useState(null);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const pressTimer = useRef(null);
  function startPress(m) {
    pressTimer.current = setTimeout(() => setActionMsg(m), 450);
  }
  function cancelPress() {
    if (pressTimer.current) { clearTimeout(pressTimer.current); pressTimer.current = null; }
  }
  const EMOJIS = ['😀','😂','😍','😊','👍','🙏','❤️','🔥','🎉','✅','🤔','😎','💯','🙌','👏','😢'];
  const fileInputRef = useRef(null);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const selectedRef = useRef(null);
  const currentUser = getStaffUser();

  useEffect(() => { selectedRef.current = selected; }, [selected]);

  const loadRooms = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi('/api/admin/internal-chat/rooms');
      setRooms(res.rooms || []);
      if (!selectedRef.current && (res.rooms || []).length && window.matchMedia('(min-width: 721px)').matches) {
        setSelected(res.rooms[0]);
      }
    } catch (e) {
      notify(e.message || 'Failed to load rooms');
    }
    setLoading(false);
  }, [notify]);

  const loadMessages = useCallback(async (room) => {
    if (!room) return;
    try {
      const res = await adminApi(`/api/admin/internal-chat/messages?room=${encodeURIComponent(room.id)}`);
      setMessages(res.messages || []);
    } catch {
      setMessages([]);
    }
  }, []);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  useEffect(() => {
    if (selected) {
      loadMessages(selected);
      adminApi('/api/admin/internal-chat/seen', { method: 'POST', body: JSON.stringify({ room: selected.id }) }).catch(() => {});
      setRooms((prev) => prev.map((r) => r.id === selected.id ? { ...r, unread: 0 } : r));
    }
  }, [selected, loadMessages]);

  // Socket connection
  useEffect(() => {
    const token = getToken();
    const socket = io({ auth: { token }, transports: ['websocket', 'polling'] });
    socketRef.current = socket;
    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', () => setConnected(false));
    socket.on('message_edited', (msg) => {
      setMessages((prev) => prev.map((m) => m.id === msg.id ? msg : m));
    });
    socket.on('message_deleted', (p) => {
      setMessages((prev) => prev.filter((m) => m.id !== p.id));
    });
    socket.on('new_message', (msg) => {
      const sel = selectedRef.current;
      if (sel && msg.room === sel.id) {
        setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
      }
      setRooms((prev) => prev.map((r) => r.id === msg.room
        ? { ...r, last_message: msg.text, last_at: msg.timestamp, unread: selectedRef.current?.id === msg.room ? 0 : (r.unread || 0) + 1 }
        : r));
    });
    socket.on('typing', (p) => {
      const sel = selectedRef.current;
      if (sel && p.room === sel.id && p.userId !== currentUser?.id) {
        if (p.isTyping) {
          setTypingUser(p.name);
          clearTimeout(window.__typingTimer);
          window.__typingTimer = setTimeout(() => setTypingUser(null), 2000);
        } else {
          setTypingUser(null);
        }
      }
    });
    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [currentUser?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  async function handleSend(attachment = null) {
    const attUrl = attachment?.url || '';
    if ((!input.trim() && !attUrl) || !selected || sending) return;
    const text = input.trim();
    setSending(true);
    setInput('');
    const isImage = attachment?.type?.startsWith('image/');
    const payload = {
      room: selected.id, text,
      image_url: isImage ? attUrl : '',
      file_url: attUrl || '',
      file_name: attachment?.name || '',
      file_type: attachment?.type || '',
    };
    const socket = socketRef.current;
    if (socket && socket.connected) {
      socket.emit('send_message', payload, (ack) => {
        setSending(false);
        if (ack?.ok && ack.message) {
          setMessages((prev) => (prev.some((m) => m.id === ack.message.id) ? prev : [...prev, ack.message]));
        } else {
          notify(ack?.error || 'Could not send');
          setInput(text);
        }
      });
    } else {
      try {
        const res = await adminApi('/api/admin/internal-chat/send', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setMessages((prev) => (prev.some((m) => m.id === res.message?.id) ? prev : [...prev, res.message]));
      } catch (e) {
        notify(e.message || 'Could not send');
        setInput(text);
      }
      setSending(false);
    }
  }

  async function handleAttach(e) {
    const file = e.target.files?.[0];
    if (!file || !selected) return;
    setUploading(true);
    try {
      const res = await uploadImage(file);
      await handleSend({ url: res.url, name: res.name || file.name, type: res.type || file.type });
    } catch (err) {
      notify(err.message || 'Upload failed');
    }
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleCreateGroup() {
    try {
      const res = await adminApi('/api/admin/internal-chat/groups', {
        method: 'POST',
        body: JSON.stringify({ name: groupName, members: selectedMembers }),
      });
      setShowCreateGroup(false);
      setGroupName('');
      setSelectedMembers([]);
      await loadRooms();
      if (res.room) {
        setSelected(res.room);
        socketRef.current?.emit('join_group', res.room.id);
      }
    } catch (e) {
      notify(e.message || 'Could not create group');
    }
  }

  async function handleEditSave(id) {
    try {
      const res = await adminApi(`/api/admin/internal-chat/messages/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ text: editingText }),
      });
      if (res.message) setMessages((prev) => prev.map((m) => (m.id === id ? res.message : m)));
      setEditingId(null);
      setEditingText('');
    } catch (e) {
      notify(e.message || 'Could not edit');
    }
  }

  async function handleDeleteMessage(id) {
    try {
      await adminApi(`/api/admin/internal-chat/messages/${id}`, { method: 'DELETE' });
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch (e) {
      notify(e.message || 'Could not delete');
    }
  }

  function handleTyping(val) {
    setInput(val);
    const socket = socketRef.current;
    if (socket && socket.connected && selected) {
      socket.emit('typing', { room: selected.id, isTyping: !!val });
    }
  }

  const avatarFor = (room) => {
    if (room.type === 'group') return 'T';
    return (room.name || '?').charAt(0).toUpperCase();
  };

  return (
    <div className="chat-shell" data-has-conv={selected ? 'true' : 'false'} style={{ display: 'flex', height: 'calc(100dvh - 168px)', minHeight: 0, background: '#fff', borderRadius: 12, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #EAEAEA' }}>
      {/* Room list */}
      <div className="chat-list" style={{ width: 280, borderRight: '1px solid #EAEAEA', display: 'flex', flexDirection: 'column', flexShrink: 0, minHeight: 0 }}>
        <div style={{ padding: 14, borderBottom: '1px solid #EAEAEA', display: 'flex', alignItems: 'center', gap: 8 }}>
          <MessageSquare size={18} color="#FF7518" />
          <button onClick={async () => {
            setShowCreateGroup(true);
            if (!teamMembers.length) {
              try {
                const res = await adminApi('/api/admin/team');
                setTeamMembers(res.members || res.team || []);
              } catch {}
            }
          }} style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid #EAEAEA', background: '#fff', cursor: 'pointer', fontSize: 11, fontWeight: 600 }}>+ Group</button>
          <span style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: connected ? '#10B981' : '#858585' }}>
            <Circle size={8} fill={connected ? '#10B981' : '#858585'} stroke="none" />
            {connected ? 'live' : 'offline'}
          </span>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
          {loading ? (
            <div style={{ padding: 30, textAlign: 'center', color: '#858585', fontSize: 12 }}>Loading…</div>
          ) : rooms.length === 0 ? (
            <div style={{ padding: 30, textAlign: 'center', color: '#858585', fontSize: 12 }}>No rooms</div>
          ) : (
            rooms.map((r) => (
              <div key={r.id} onClick={() => setSelected(r)} style={{
                padding: '12px 14px', cursor: 'pointer', borderBottom: '1px solid #F1F1F2',
                background: selected?.id === r.id ? '#FFF4EC' : '#fff',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 40, height: 40, borderRadius: '50%', background: r.type === 'group' ? '#171717' : '#FF7518', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>
                    {avatarFor(r)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                      <div style={{ fontWeight: 600, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {r.name}
                      </div>
                      {r.last_at && (
                        <div style={{ fontSize: 10, color: '#858585', whiteSpace: 'nowrap' }}>
                          {new Date(r.last_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginTop: 2 }}>
                      <div style={{ fontSize: 11, color: '#858585', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1, minWidth: 0 }}>
                        {r.last_message || (r.type === 'group' ? `${r.members || 0} members` : (r.role || 'staff'))}
                      </div>
                      {(r.unread || 0) > 0 && (
                        <span style={{ minWidth: 18, height: 18, padding: '0 5px', borderRadius: 999, background: '#FF7518', color: '#fff', fontSize: 10, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                          {r.unread}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Thread */}
      <div className="chat-thread" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }} data-chat-thread>
        {selected ? (
          <>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid #EAEAEA', display: 'flex', alignItems: 'center', gap: 10, background: '#F7F7F8' }}>
              <button onClick={() => setSelected(null)} className="chat-back" style={{ padding: 4, borderRadius: 4, border: 'none', background: 'none', cursor: 'pointer', color: '#858585' }}>
                <ChevronLeft size={18} />
              </button>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: selected.type === 'group' ? '#171717' : '#FF7518', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13 }}>
                {avatarFor(selected)}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{selected.name}</div>
                <div style={{ fontSize: 11, color: '#858585' }}>{selected.type === 'group' ? 'All team members' : 'Direct message'}</div>
              </div>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 8, minHeight: 0 }}>
              {messages.length === 0 && (
                <div style={{ textAlign: 'center', color: '#858585', fontSize: 13, marginTop: 40 }}>No messages yet. Start the conversation.</div>
              )}
              {messages.map((m) => {
                const isMe = Number(m.sender_id) === Number(currentUser?.id);
                return (
                  <div key={m.id} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start' }}
                    onPointerDown={() => startPress(m)}
                    onPointerUp={cancelPress}
                    onPointerLeave={cancelPress}
                    onContextMenu={(e) => { e.preventDefault(); setActionMsg(m); }}>
                    <div style={{
maxWidth: '78%', padding: '9px 12px', borderRadius: isMe ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
                       background: isMe ? c.accent : c.sunken,
                      color: isMe ? '#fff' : c.text,
                      fontSize: 13, lineHeight: 1.5,
                    }}>
                      {!isMe && <div style={{ fontSize: 10.5, fontWeight: 600, opacity: 0.7, marginBottom: 2 }}>{m.sender_name}</div>}
                      {m.image_url && (
                        <img src={m.image_url} alt="" style={{ maxWidth: '100%', borderRadius: 8, marginBottom: m.text ? 6 : 0, display: 'block' }} />
                      )}
                      {m.file_url && !m.image_url && (
                        <a href={m.file_url} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 8px', borderRadius: 6, background: 'rgba(0,0,0,0.06)', color: 'inherit', textDecoration: 'none', marginBottom: m.text ? 6 : 0, fontSize: 12 }}>
                          📎 {m.file_name || 'Attachment'}
                        </a>
                      )}
                      {editingId === m.id ? (
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <input value={editingText} onChange={(e) => setEditingText(e.target.value)}
                            style={{ flex: 1, minWidth: 0, padding: '6px 8px', borderRadius: 6, border: `1px solid ${c.border}`, fontSize: 13 }} />
                          <button onClick={() => handleEditSave(m.id)} style={{ fontSize: 11, padding: '4px 8px', borderRadius: 4, border: 'none', background: c.accent, color: '#fff', cursor: 'pointer' }}>Save</button>
                          <button onClick={() => { setEditingId(null); setEditingText(''); }} style={{ fontSize: 11, padding: '4px 8px', borderRadius: 4, border: 'none', background: c.sunken, color: c.text, cursor: 'pointer' }}>Cancel</button>
                        </div>
                      ) : (
                        m.text && <div>{m.text}{m.edited_at ? <span style={{ fontSize: 9, opacity: 0.6, marginLeft: 4 }}>(edited)</span> : null}</div>
                      )}
                      {editingId === m.id ? null : null}
                      <div style={{ fontSize: 10, opacity: 0.7, marginTop: 4, textAlign: 'right' }}>
                        {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                );
              })}
              {typingUser && (
                <div style={{ fontSize: 11, color: '#858585', fontStyle: 'italic' }}>{typingUser} is typing…</div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {showEmoji && (
              <div style={{ padding: '8px 12px', borderTop: `1px solid ${c.border}`, background: c.card, display: 'flex', flexWrap: 'wrap', gap: 6, flexShrink: 0 }}>
                {EMOJIS.map((em) => (
                  <button key={em} onClick={() => { setInput((v) => v + em); setShowEmoji(false); }}
                    style={{ fontSize: 18, border: 'none', background: 'none', cursor: 'pointer', padding: 2 }}>
                    {em}
                  </button>
                ))}
              </div>
            )}
            <div style={{ padding: 12, borderTop: `1px solid ${c.border}`, background: c.card, display: 'flex', gap: 8, flexShrink: 0, alignItems: 'center', flexWrap: 'wrap' }}>
              <input ref={fileInputRef} type="file" accept="*/*" onChange={handleAttach} style={{ display: 'none' }} />
              <button onClick={() => setShowEmoji((v) => !v)}
                title="Emoji"
                style={{
                  padding: '10px 12px', borderRadius: radius.sm, border: `1.5px solid ${c.border}`,
                  background: c.card, color: c.text, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
                }}>
                😊
              </button>
              <button onClick={() => fileInputRef.current?.click()} disabled={uploading || sending}
                title="Attach file"
                style={{
                  padding: '10px 12px', borderRadius: radius.sm, border: `1.5px solid ${c.border}`,
                  background: c.card, color: c.text, cursor: uploading ? 'default' : 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                {uploading ? '…' : <Paperclip size={16} />}
              </button>
              {uploading && <span style={{ fontSize: 11, color: c.muted }}>Uploading…</span>}
              <input value={input} onChange={(e) => handleTyping(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                placeholder="Type a message…"
                style={{
                  flex: 1, minWidth: 0, padding: '10px 14px', borderRadius: radius.sm, fontSize: 13, fontFamily: font.sans,
                  border: `1.5px solid ${c.border}`, background: c.card, color: c.text, outline: 'none', boxSizing: 'border-box',
                }} />
              <button onClick={() => handleSend()} disabled={sending || (!input.trim() && !uploading)}
                style={{
                  padding: '10px 16px', borderRadius: radius.sm, border: 'none',
                  background: input.trim() ? c.accent : c.sunken,
                  color: input.trim() ? '#fff' : c.disabled,
                  cursor: sending ? 'default' : 'pointer',
                  display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 600, fontFamily: font.sans,
                }}>
                <Send size={14} /> {sending ? '…' : 'Send'}
              </button>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#858585', fontSize: 14 }}>
            Select a conversation to start chatting
          </div>
        )}
      </div>
      {actionMsg && (
        <div onClick={() => setActionMsg(null)} style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 420, background: '#fff', borderRadius: '16px 16px 0 0', padding: 12, boxShadow: '0 -4px 20px rgba(0,0,0,0.15)' }}>
            {(Number(actionMsg.sender_id) === Number(currentUser?.id) || currentUser?.role === 'super_admin') && (
              <button onClick={() => { setEditingId(actionMsg.id); setEditingText(actionMsg.text || ''); setActionMsg(null); }} style={{ display: 'block', width: '100%', padding: 12, border: 'none', background: 'none', textAlign: 'left', fontSize: 14, cursor: 'pointer', borderRadius: 8 }}>Edit</button>
            )}
            <button onClick={() => { handleDeleteMessage(actionMsg.id); setActionMsg(null); }} style={{ display: 'block', width: '100%', padding: 12, border: 'none', background: 'none', textAlign: 'left', fontSize: 14, cursor: 'pointer', borderRadius: 8 }}>Unsend</button>
            <button onClick={() => { handleDeleteMessage(actionMsg.id); setActionMsg(null); }} style={{ display: 'block', width: '100%', padding: 12, border: 'none', background: 'none', textAlign: 'left', fontSize: 14, cursor: 'pointer', borderRadius: 8 }}>Delete</button>
            <button onClick={() => setActionMsg(null)} style={{ display: 'block', width: '100%', padding: 12, border: 'none', background: '#F5F5F5', textAlign: 'center', fontSize: 14, cursor: 'pointer', borderRadius: 8, marginTop: 4 }}>Cancel</button>
          </div>
        </div>
      )}
      {showCreateGroup && (
        <div onClick={() => setShowCreateGroup(false)} style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 420, background: '#fff', borderRadius: 16, padding: 20, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 700 }}>Create Group</h3>
            <input value={groupName} onChange={(e) => setGroupName(e.target.value)} placeholder="Group name"
              style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid #EAEAEA', fontSize: 13, boxSizing: 'border-box', marginBottom: 12 }} />
            <div style={{ maxHeight: 220, overflowY: 'auto', marginBottom: 12 }}>
              {(teamMembers || []).filter((m) => Number(m.id) !== Number(currentUser?.id)).map((m) => (
                <label key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 4px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={selectedMembers.includes(m.id)} onChange={(e) => {
                    if (e.target.checked) setSelectedMembers((prev) => [...prev, m.id]);
                    else setSelectedMembers((prev) => prev.filter((x) => x !== m.id));
                  }} />
                  <span style={{ fontSize: 13 }}>{m.name || m.email}</span>
                </label>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setShowCreateGroup(false)} style={{ flex: 1, padding: 10, borderRadius: 8, border: '1px solid #EAEAEA', background: '#fff', cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleCreateGroup} style={{ flex: 1, padding: 10, borderRadius: 8, border: 'none', background: '#FF7518', color: '#fff', cursor: 'pointer', fontWeight: 600 }}>Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
