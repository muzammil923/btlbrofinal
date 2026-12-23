import { dbHelpers } from '../db.js';
import db from '../db.js';

export function dmRoom(a, b) {
  const [x, y] = [Number(a), Number(b)].sort((n, m) => n - m);
  return `dm:${x}:${y}`;
}

export function canAccessRoom(user, room) {
  if (!user) return false;
  if (room === 'team') return true;
  const gm = String(room || '').match(/^group:(\d+)$/);
  if (gm) {
    const g = dbHelpers.getTeamGroupById(gm[1]);
    return !!g && (g.members || []).map(Number).includes(Number(user.id));
  }
  const m = String(room || '').match(/^dm:(\d+):(\d+)$/);
  if (!m) return false;
  return [Number(m[1]), Number(m[2])].includes(Number(user.id));
}

export function listRooms(user) {
  const staff = (dbHelpers.getTeamMembers() || [])
    .filter((u) => Number(u.id) !== Number(user.id) && u.is_active !== false);
  const groups = (dbHelpers.getTeamGroups() || [])
    .filter((g) => (g.members || []).map(Number).includes(Number(user.id)));
  const enrich = (room) => {
    const msgs = dbHelpers.getTeamMessages(room.id) || [];
    const last = msgs.length ? msgs[msgs.length - 1] : null;
    const reads = dbHelpers.getTeamChatReads() || [];
    const read = reads.find((r) => Number(r.user_id) === Number(user.id) && r.room === room.id);
    const lastSeen = read?.last_seen_at ? new Date(read.last_seen_at).getTime() : 0;
    const unread = msgs.filter((m) => Number(m.sender_id) !== Number(user.id) && new Date(m.timestamp).getTime() > lastSeen).length;
    return {
      ...room,
      message_count: msgs.length,
      unread,
      last_message: last ? last.text : '',
      last_at: last ? last.timestamp : null,
    };
  };
  return [
    enrich({ id: 'team', name: 'Team Chat', type: 'group', members: (dbHelpers.getTeamMembers() || []).length }),
    ...groups.map((g) => enrich({ id: `group:${g.id}`, name: g.name, type: 'group', members: (g.members || []).length, isCustom: true })),
    ...staff.map((u) => enrich({
      id: dmRoom(user.id, u.id),
      name: u.name || u.email,
      type: 'dm',
      userId: u.id,
      role: u.role || '',
    })),
  ];
}

export function getMessages(room, limit = 200) {
  const msgs = dbHelpers.getTeamMessages(room) || [];
  return limit ? msgs.slice(-limit) : msgs;
}

export function markRead(user, room) {
  if (!canAccessRoom(user, room)) return;
  const msgs = dbHelpers.getTeamMessages(room) || [];
  const last = msgs.length ? msgs[msgs.length - 1] : null;
  const ts = last ? last.timestamp : new Date().toISOString();
  dbHelpers.markTeamChatRead(user.id, room, ts);
}

export function createGroup({ user, name, members }) {
  const n = String(name || '').trim();
  if (!n) throw new Error('Group name required');
  const memberIds = Array.from(new Set([Number(user.id), ...(members || []).map(Number)]));
  if (memberIds.length < 2) throw new Error('Select at least one member');
  const group = dbHelpers.addTeamGroup({ name: n, members: memberIds, created_by: user.id });
  return { id: `group:${group.id}`, name: group.name, type: 'group', members: memberIds.length };
}

export function editMessage({ id, user, text }) {
  const msgs = dbHelpers.getTeamMessages ? (dbHelpers.getTeamMessages('team') || []).concat() : [];
  // find across rooms
  const all = (dbHelpers.getTeamMessages ? [] : []);
  // simpler: search db directly via getTeamMessages per room unknown; use dbHelpers by id
  const msg = (db.data?.team_messages || []).find((m) => Number(m.id) === Number(id));
  if (!msg) throw new Error('Message not found');
  if (!canAccessRoom(user, msg.room)) throw new Error('Not allowed');
  if (Number(msg.sender_id) !== Number(user.id) && user.role !== 'super_admin') throw new Error('Not allowed');
  const t = String(text || '').trim();
  if (!t && !msg.file_url && !msg.image_url) throw new Error('Message text required');
  return dbHelpers.updateTeamMessage(id, { text: t });
}

export function deleteMessage({ id, user }) {
  const msg = (db.data?.team_messages || []).find((m) => Number(m.id) === Number(id));
  if (!msg) throw new Error('Message not found');
  if (!canAccessRoom(user, msg.room)) throw new Error('Not allowed');
  if (Number(msg.sender_id) !== Number(user.id) && user.role !== 'super_admin') throw new Error('Not allowed');
  const ok = dbHelpers.deleteTeamMessage(id);
  if (!ok) throw new Error('Could not delete');
  return { id: Number(id), room: msg.room };
}

export function sendMessage({ room, user, text, image_url, file_url, file_name, file_type }) {
  const t = String(text || '').trim();
  const img = image_url ? String(image_url).trim() : '';
  const furl = file_url ? String(file_url).trim() : '';
  const fname = file_name ? String(file_name).trim() : '';
  const ftype = file_type ? String(file_type).trim() : '';
  if (!t && !img && !furl) throw new Error('Message text or attachment required');
  if (!canAccessRoom(user, room)) throw new Error('Not allowed in this room');
  return dbHelpers.addTeamMessage({
    room,
    sender_id: user.id,
    sender_name: user.name || user.email,
    text: t,
    image_url: img || undefined,
    file_url: furl || undefined,
    file_name: fname || undefined,
    file_type: ftype || undefined,
  });
}

export function initTeamChat(io) {
  io.use((socket, next) => {
    try {
      const token = socket.handshake?.auth?.token || socket.handshake?.query?.token;
      const session = token ? dbHelpers.getSession(token) : null;
      const user = session ? dbHelpers.getUserById(session.user_id) : null;
      if (!user || !user.is_team || user.is_active === false) {
        return next(new Error('Staff sign-in required'));
      }
      socket.data.user = user;
      next();
    } catch (e) {
      next(e);
    }
  });

  io.on('connection', (socket) => {
    const user = socket.data.user;
    socket.join('team');
    socket.join(`user:${user.id}`);
    for (const u of (dbHelpers.getTeamMembers() || [])) {
      if (Number(u.id) !== Number(user.id)) socket.join(dmRoom(user.id, u.id));
    }
    for (const g of (dbHelpers.getTeamGroups() || [])) {
      if ((g.members || []).map(Number).includes(Number(user.id))) socket.join(`group:${g.id}`);
    }

    socket.on('join_group', (roomId) => {
      const m = String(roomId || '').match(/^group:(\d+)$/);
      if (!m) return;
      const g = dbHelpers.getTeamGroupById(m[1]);
      if (!g || !(g.members || []).map(Number).includes(Number(user.id))) return;
      socket.join(roomId);
    });

    socket.on('send_message', (payload, cb) => {
      try {
        const msg = sendMessage({ room: payload?.room, user, text: payload?.text, image_url: payload?.image_url, file_url: payload?.file_url, file_name: payload?.file_name, file_type: payload?.file_type });
        io.to(payload.room).emit('new_message', msg);
        if (typeof cb === 'function') cb({ ok: true, message: msg });
      } catch (e) {
        if (typeof cb === 'function') cb({ ok: false, error: e.message });
      }
    });

    socket.on('typing', (payload) => {
      const room = payload?.room;
      if (!canAccessRoom(user, room)) return;
      socket.to(room).emit('typing', {
        room,
        userId: user.id,
        name: user.name || user.email,
        isTyping: !!payload?.isTyping,
      });
    });
  });
}
