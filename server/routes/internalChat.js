import express from 'express';
import { dbHelpers } from '../db.js';
import { requireStaff } from '../middleware/staffAuth.js';
import { listRooms, getMessages, sendMessage, canAccessRoom, markRead, editMessage, deleteMessage, createGroup } from '../services/teamChat.js';

const router = express.Router();

router.get('/rooms', requireStaff, (req, res) => {
  try {
    res.json({ rooms: listRooms(req.staff) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/messages', requireStaff, (req, res) => {
  try {
    const room = req.query.room;
    if (!canAccessRoom(req.staff, room)) return res.status(403).json({ error: 'Not allowed' });
    res.json({ messages: getMessages(room) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/seen', requireStaff, (req, res) => {
  try {
    const room = req.body?.room;
    if (!canAccessRoom(req.staff, room)) return res.status(403).json({ error: 'Not allowed' });
    markRead(req.staff, room);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/send', requireStaff, (req, res) => {
  try {
const { room, text, image_url, file_url, file_name, file_type } = req.body || {};
const msg = sendMessage({ room, user: req.staff, text, image_url, file_url, file_name, file_type });
    const io = req.app.get('io');
    if (io) io.to(room).emit('new_message', msg);
    res.json({ success: true, message: msg });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.put('/messages/:id', requireStaff, (req, res) => {
  try {
    const msg = editMessage({ id: req.params.id, user: req.staff, text: req.body?.text });
    const io = req.app.get('io');
    if (io) io.to(msg.room).emit('message_edited', msg);
    res.json({ success: true, message: msg });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.delete('/messages/:id', requireStaff, (req, res) => {
  try {
    const out = deleteMessage({ id: req.params.id, user: req.staff });
    const io = req.app.get('io');
    if (io) io.to(out.room).emit('message_deleted', { id: out.id, room: out.room });
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.post('/groups', requireStaff, (req, res) => {
  try {
    const room = createGroup({ user: req.staff, name: req.body?.name, members: req.body?.members });
    const io = req.app.get('io');
    if (io) {
      // notify members to join the new room for real-time delivery
      const g = dbHelpers.getTeamGroupById(Number(String(room.id).split(':')[1]));
      for (const id of (g?.members || [])) io.to(`user:${id}`).emit('join_group', room.id);
    }
    res.json({ success: true, room });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

export default router;
