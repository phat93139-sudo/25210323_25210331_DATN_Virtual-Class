let socket = null;
let currentSession = null;
const wsOrigin = (location.protocol === 'file:' ? 'ws://127.0.0.1:8000' : location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host

export function connectRoom(maBuoi, token, onMessage){
    if (socket && currentSession === maBuoi && socket.readyState <= WebSocket.OPEN)
        return;
    closeRoom();
    socket = new WebSocket(`${wsOrigin}/ws/buoi/${encodeURIComponent(maBuoi)}?token=${encodeURIComponent(token)}`)
    currentSession = maBuoi
    socket.onmessage = (e) => {
        try{
            onMessage(JSON.parse(e.data));
        }catch{}
    }
    socket.onclose = () =>{
        if(currentSession === maBuoi){
            socket = null;
            currentSession = null;
        }
    }
}

export function send(payload){
    if(socket && socket.readyState === WebSocket.OPEN)
        socket.send(JSON.stringify(payload));
}

export function closeRoom(){
    if(socket !== null){
        socket.close();
        socket = null;
        currentSession = null;
    }
}

