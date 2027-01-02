import {send} from './ws.js'
const ICE_CONFIG = { iceServers: [{urls: 'stun:stun.l.google.com:19302'}]}; // Stun server để tìm IP/Port
const peers = new Map();
const remoteStreams = new Map(); // luồng mic/cam
let localStream = null; // luồng mic/cam của mình
let onRemoteChange = null; // update lại screen

export function setRemoteHandler(fn){
    onRemoteChange = fn;
}

function createPeer(peerId){
    if(peers.has(peerId))
        return peers.get(peerId);
    const pc = new RTCPeerConnection(ICE_CONFIG);
    peers.set(peerId, pc);
    if (localStream !== null) {
        for (const track of localStream.getTracks()) {
            pc.addTrack(track, localStream);
        }
    }
    pc.onicecandidate = (e) => {
        if (e.candidate)
            send({ type: 'webrtc_ice', to: 'peerId', candidate: `${e.candidate}` })
    }
}