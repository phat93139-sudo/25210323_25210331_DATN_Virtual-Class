import {send} from './ws.js'
const ICE_CONFIG = { iceSevers: [{urls: 'stun:stun.l.google.com:19302'}]};
const peers = new Map();
const remoteStreams = new Map();
let localStream = null;
let onRemoteChange = null; //update lại screen

export function setRemoteHandler(fn){
    onRemoteChange = fn;
}

function createPeer(peerId){
    if(peers.has(peerId))
        return peers.get(peerId);
    const pc = new RTCPeerConnection(ICE_CONFIG);
    peers.set(peerId, pc);
    if(localStream !== null)
}