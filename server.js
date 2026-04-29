const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

app.use(express.static(__dirname));
app.use(express.static(path.join(__dirname, 'public')));

const groupChats = {};
const connectedUsers = {};
const privateMessages = {};
const groupMessages = {};

function privateChatId(userA, userB) {
    return [userA, userB].sort((a, b) => a.localeCompare(b)).join('__');
}

function getUserGroups(username) {
    return Object.values(groupChats).filter(group => group.members.includes(username));
}

function joinUserGroups(socket) {
    getUserGroups(socket.username).forEach(group => socket.join(group.id));
}

function emitGroupToMembers(group, eventName = 'room_added') {
    group.members.forEach(member => {
        const memberSocketId = connectedUsers[member];
        if (memberSocketId) {
            const memberSocket = io.sockets.sockets.get(memberSocketId);
            if (memberSocket) {
                memberSocket.join(group.id);
            }
        }
        io.to(member).emit(eventName, group);
    });
}

function emitOnlineUsers() {
    io.emit('online_users', Object.keys(connectedUsers));
}

io.on('connection', (socket) => {
    
    socket.on('register_user', (username) => {
        // Ігноруємо гостей або пусті імена
        if (!username || username === 'Guest') return;
        
        socket.username = username;
        connectedUsers[username] = socket.id;
        socket.join(username);
        
        // Якщо у вас є функція для приєднання до груп, залишаємо її
        if (typeof joinUserGroups === 'function') {
            joinUserGroups(socket);
        }
        
        // Відправляємо список груп користувачу
        if (typeof getUserGroups === 'function') {
            socket.emit('groups_list', getUserGroups(username));
        }
        
        // ТУТ ГОЛОВНЕ ДОДАВАННЯ: Сповіщаємо всіх користувачів, що хтось зайшов
        emitOnlineUsers();
        console.log(`Користувач ${username} онлайн.`);
    }); // <-- Тільки одне правильне закриття для register_user

    socket.on('create_group', ({ roomName, members = [] }) => {
        if (!socket.username || !roomName.trim()) {
            return;
        }

        const uniqueMembers = Array.from(new Set([...members, socket.username]))
            .map(member => member.trim())
            .filter(Boolean);

        if (uniqueMembers.length < 2) {
            socket.emit('chat_error', 'Select at least one student for the room.');
            return;
        }

        const roomId = `room_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const group = {
            id: roomId,
            name: roomName.trim(),
            admin: socket.username,
            members: uniqueMembers
        };

        groupChats[roomId] = group;
        groupMessages[roomId] = [];
        emitGroupToMembers(group);
    });

    socket.on('add_to_group', ({ roomId, newMember }) => {
        const group = groupChats[roomId];

        if (!group || group.admin !== socket.username || !newMember) {
            return;
        }

        if (!group.members.includes(newMember)) {
            group.members.push(newMember);
            emitGroupToMembers(group, 'group_updated');
        }
    });

    socket.on('load_messages', ({ chatId, isGroup }) => {
        if (!socket.username || !chatId) {
            return;
        }

        if (isGroup) {
            const group = groupChats[chatId];
            if (!group || !group.members.includes(socket.username)) {
                return;
            }
            socket.emit('messages_loaded', {
                chatId,
                isGroup: true,
                messages: groupMessages[chatId] || [],
                group
            });
            return;
        }

        const id = privateChatId(socket.username, chatId);
        socket.emit('messages_loaded', {
            chatId,
            isGroup: false,
            messages: privateMessages[id] || []
        });
    });

    socket.on('send_message', ({ to, text, isGroup }) => {
        if (!socket.username || !to || !text || !text.trim()) {
            return;
        }

        const payload = {
            from: socket.username,
            text: text.trim(),
            to,
            isGroup: Boolean(isGroup),
            timestamp: new Date().toLocaleTimeString('uk-UA', {
                hour: '2-digit',
                minute: '2-digit'
            })
        };

        if (isGroup) {
            const group = groupChats[to];
            if (!group || !group.members.includes(socket.username)) {
                return;
            }

            groupMessages[to] = groupMessages[to] || [];
            groupMessages[to].push(payload);
            io.to(to).emit('receive_message', payload);
            return;
        }

        const id = privateChatId(socket.username, to);
        privateMessages[id] = privateMessages[id] || [];
        privateMessages[id].push(payload);

        io.to(to).emit('receive_message', payload);
        socket.emit('receive_message', payload);
    });

    socket.on('disconnect', () => {
        if (socket.username && connectedUsers[socket.username] === socket.id) {
            // Видаляємо користувача зі списку активних
            delete connectedUsers[socket.username];
            
            // ТУТ ГОЛОВНЕ ДОДАВАННЯ: Сповіщаємо всіх, що користувач вийшов
            emitOnlineUsers();
        }
        console.log(`Користувач відключився`);
    });

}); 

const PORT = Number(process.env.PORT) || 5502;

function startServer(port) {
    server.once('error', (error) => {
        if (error.code === 'EADDRINUSE' && port === PORT) {
            startServer(port + 1);
            return;
        }

        throw error;
    });

    server.listen(port, () => {
        console.log(`Server started on http://localhost:${port}`);
    });
}

startServer(PORT);
