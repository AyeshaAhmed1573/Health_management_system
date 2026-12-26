// src/components/video-call/VideoCall.jsx
import { useState, useEffect, useRef } from "react";
import { Video, VideoOff, Mic, MicOff, PhoneOff, Monitor, MonitorOff } from "../node_modules/lucide-react/dist/esm/lucide-react.js";
import SimplePeer from "simple-peer";
import { getSocket } from "@/lib/socket";
var VideoCall = ({ appointmentId, roomId, onEndCall }) => {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState("connecting");
  const [callDuration, setCallDuration] = useState(0);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerRef = useRef(null);
  const streamRef = useRef(null);
  const socketRef = useRef(null);
  const timerRef = useRef(null);
  useEffect(() => {
    let cancelled = false;
    const getMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        setLocalStream(stream);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing media devices:", err);
        setConnectionStatus("error");
      }
    };
    getMedia();
    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);
  useEffect(() => {
    if (!localStream || !roomId || !appointmentId) return;
    const socket = getSocket();
    if (!socket) {
      setConnectionStatus("error");
      return;
    }
    socketRef.current = socket;
    const onParticipantJoined = ({ participantCount } = {}) => {
      console.log("Participant joined:", participantCount);
      if (participantCount === 2 && !peerRef.current) {
        createPeerConnection(true);
      }
    };
    const onParticipantLeft = () => {
      console.log("Participant left");
      if (peerRef.current) {
        peerRef.current.destroy();
        peerRef.current = null;
      }
      setRemoteStream(null);
      setConnectionStatus("connecting");
    };
    const onOffer = ({ offer }) => {
      if (peerRef.current) {
        peerRef.current.signal(offer);
      } else {
        createPeerConnection(false, offer);
      }
    };
    const onAnswer = ({ answer }) => peerRef.current?.signal(answer);
    const onIceCandidate = ({ candidate }) => peerRef.current?.signal(candidate);
    socket.on("connect", joinVideoCall);
    socket.on("video-call:participant-joined", onParticipantJoined);
    socket.on("video-call:participant-left", onParticipantLeft);
    socket.on("video-call:offer", onOffer);
    socket.on("video-call:answer", onAnswer);
    socket.on("video-call:ice-candidate", onIceCandidate);
    if (socket.connected) joinVideoCall();
    return () => {
      socket.off("connect", joinVideoCall);
      socket.off("video-call:participant-joined", onParticipantJoined);
      socket.off("video-call:participant-left", onParticipantLeft);
      socket.off("video-call:offer", onOffer);
      socket.off("video-call:answer", onAnswer);
      socket.off("video-call:ice-candidate", onIceCandidate);
      socket.emit("video-call:leave", { roomId });
      socketRef.current = null;
      if (peerRef.current) {
        peerRef.current.destroy();
        peerRef.current = null;
      }
      if (timerRef.current) clearInterval(timerRef.current);
      setRemoteStream(null);
    };
  }, [localStream, roomId, appointmentId]);
  useEffect(() => {
    if (connectionStatus === "connected") {
      timerRef.current = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1e3);
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [connectionStatus]);
  const joinVideoCall = () => {
    const socket = socketRef.current;
    if (!socket || !roomId || !appointmentId) return;
    socket.emit("video-call:join", { roomId, appointmentId }, (response) => {
      if (!response?.success) {
        console.error("Failed to join video call:", response?.error);
        setConnectionStatus("error");
        return;
      }
      console.log("Joined video call:", response);
      if (response.participantCount === 1) {
        setConnectionStatus("waiting");
      } else {
        createPeerConnection(false);
      }
    });
  };
  const createPeerConnection = (isInitiator, pendingSignal = null) => {
    if (peerRef.current) return peerRef.current;
    const stream = streamRef.current || localStream;
    if (!stream) {
      console.error("No local stream available for peer connection");
      return null;
    }
    const peer = new SimplePeer({
      initiator: isInitiator,
      trickle: false,
      stream
    });
    peerRef.current = peer;
    peer.on("signal", (signal) => {
      if (isInitiator) {
        socketRef.current?.emit("video-call:offer", { roomId, offer: signal });
      } else {
        socketRef.current?.emit("video-call:answer", { roomId, answer: signal });
      }
    });
    peer.on("stream", (remote) => {
      setRemoteStream(remote);
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = remote;
      }
    });
    peer.on("connect", () => {
      console.log("Peer connection established");
      setConnectionStatus("connected");
    });
    peer.on("error", (err) => {
      console.error("Peer connection error:", err);
      setConnectionStatus("error");
    });
    peer.on("close", () => {
      console.log("Peer connection closed");
      if (peerRef.current === peer) peerRef.current = null;
      setConnectionStatus("ended");
    });
    if (pendingSignal) peer.signal(pendingSignal);
    return peer;
  };
  const toggleMute = () => {
    const stream = streamRef.current;
    if (stream) {
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  };
  const toggleVideo = () => {
    const stream = streamRef.current;
    if (stream) {
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOff(!videoTrack.enabled);
      }
    }
  };
  const toggleScreenShare = async () => {
    const stream = streamRef.current;
    try {
      if (!isScreenSharing) {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true
        });
        const screenTrack = screenStream.getVideoTracks()[0];
        if (peerRef.current && stream) {
          peerRef.current.replaceTrack(
            stream.getVideoTracks()[0],
            screenTrack,
            stream
          );
        }
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = screenStream;
        }
        screenTrack.onended = () => {
          setIsScreenSharing(false);
          if (localVideoRef.current && stream) {
            localVideoRef.current.srcObject = stream;
          }
          if (peerRef.current && stream) {
            peerRef.current.replaceTrack(screenTrack, stream.getVideoTracks()[0], stream);
          }
        };
        setIsScreenSharing(true);
      } else {
        const videoTrack = stream?.getVideoTracks()[0];
        if (peerRef.current && videoTrack && peerRef.current.streams[0]) {
          peerRef.current.replaceTrack(
            peerRef.current.streams[0].getVideoTracks()[0],
            videoTrack,
            peerRef.current.streams[0]
          );
        }
        if (localVideoRef.current && stream) {
          localVideoRef.current.srcObject = stream;
        }
        setIsScreenSharing(false);
      }
    } catch (err) {
      console.error("Error toggling screen share:", err);
    }
  };
  const endCall = () => {
    if (peerRef.current) {
      peerRef.current.destroy();
      peerRef.current = null;
    }
    socketRef.current?.emit("video-call:leave", { roomId });
    onEndCall();
  };
  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };
  return /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 bg-gray-900 flex flex-col items-center justify-center z-50" }, /* @__PURE__ */ React.createElement("div", { className: "w-full max-w-6xl p-4" }, /* @__PURE__ */ React.createElement("div", { className: "flex justify-between items-center mb-4 text-white" }, /* @__PURE__ */ React.createElement("h2", { className: "text-xl font-semibold" }, "Video Consultation"), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-4" }, /* @__PURE__ */ React.createElement("span", { className: `px-3 py-1 rounded-full text-sm ${connectionStatus === "connected" ? "bg-green-500" : connectionStatus === "error" || connectionStatus === "ended" ? "bg-red-500" : "bg-yellow-500"}` }, connectionStatus), /* @__PURE__ */ React.createElement("span", { className: "text-lg font-mono" }, formatDuration(callDuration)))), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4 mb-4" }, /* @__PURE__ */ React.createElement("div", { className: "relative bg-gray-800 rounded-lg overflow-hidden aspect-video" }, /* @__PURE__ */ React.createElement(
    "video",
    {
      ref: localVideoRef,
      autoPlay: true,
      muted: true,
      playsInline: true,
      className: "w-full h-full object-cover"
    }
  ), isVideoOff && /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 flex items-center justify-center bg-gray-700" }, /* @__PURE__ */ React.createElement(VideoOff, { className: "w-16 h-16 text-gray-400" })), /* @__PURE__ */ React.createElement("div", { className: "absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded text-white text-sm" }, "You")), /* @__PURE__ */ React.createElement("div", { className: "relative bg-gray-800 rounded-lg overflow-hidden aspect-video" }, /* @__PURE__ */ React.createElement(
    "video",
    {
      ref: remoteVideoRef,
      autoPlay: true,
      playsInline: true,
      className: "w-full h-full object-cover"
    }
  ), !remoteStream && /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 flex items-center justify-center bg-gray-700" }, /* @__PURE__ */ React.createElement(Video, { className: "w-16 h-16 text-gray-400" })), /* @__PURE__ */ React.createElement("div", { className: "absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded text-white text-sm" }, connectionStatus === "connected" ? "Connected" : "Waiting..."))), /* @__PURE__ */ React.createElement("div", { className: "flex justify-center gap-4" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: toggleMute,
      className: `p-4 rounded-full ${isMuted ? "bg-red-500" : "bg-gray-700"} text-white hover:opacity-80 transition`
    },
    isMuted ? /* @__PURE__ */ React.createElement(MicOff, { className: "w-6 h-6" }) : /* @__PURE__ */ React.createElement(Mic, { className: "w-6 h-6" })
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: toggleVideo,
      className: `p-4 rounded-full ${isVideoOff ? "bg-red-500" : "bg-gray-700"} text-white hover:opacity-80 transition`
    },
    isVideoOff ? /* @__PURE__ */ React.createElement(VideoOff, { className: "w-6 h-6" }) : /* @__PURE__ */ React.createElement(Video, { className: "w-6 h-6" })
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: toggleScreenShare,
      className: `p-4 rounded-full ${isScreenSharing ? "bg-blue-500" : "bg-gray-700"} text-white hover:opacity-80 transition`
    },
    isScreenSharing ? /* @__PURE__ */ React.createElement(MonitorOff, { className: "w-6 h-6" }) : /* @__PURE__ */ React.createElement(Monitor, { className: "w-6 h-6" })
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: endCall,
      className: "p-4 rounded-full bg-red-600 text-white hover:bg-red-700 transition"
    },
    /* @__PURE__ */ React.createElement(PhoneOff, { className: "w-6 h-6" })
  ))));
};
var VideoCall_default = VideoCall;
export {
  VideoCall_default as default
};
