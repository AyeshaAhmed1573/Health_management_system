import { useState, useEffect, useRef } from 'react';
import { Video, VideoOff, Mic, MicOff, PhoneOff, Monitor, MonitorOff } from 'lucide-react';
import SimplePeer from 'simple-peer';
import { io } from 'socket.io-client';

const VideoCall = ({ appointmentId, roomId, onEndCall, token }) => {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [callDuration, setCallDuration] = useState(0);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerRef = useRef(null);
  const socketRef = useRef(null);
  const timerRef = useRef(null);

  // Initialize socket connection
  useEffect(() => {
    const socket = io(import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000', {
      auth: { token },
      transports: ['websocket'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Connected to socket server');
      joinVideoCall();
    });

    socket.on('video-call:participant-joined', ({ participantCount }) => {
      console.log('Participant joined:', participantCount);
      if (participantCount === 2) {
        setConnectionStatus('connected');
      }
    });

    socket.on('video-call:participant-left', () => {
      console.log('Participant left');
      setConnectionStatus('ended');
    });

    socket.on('video-call:offer', handleOffer);
    socket.on('video-call:answer', handleAnswer);
    socket.on('video-call:ice-candidate', handleIceCandidate);

    return () => {
      socket.disconnect();
    };
  }, [appointmentId, roomId, token]);

  // Get local media stream
  useEffect(() => {
    const getMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        setLocalStream(stream);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error('Error accessing media devices:', err);
        setConnectionStatus('error');
      }
    };

    getMedia();

    return () => {
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Start call duration timer
  useEffect(() => {
    if (connectionStatus === 'connected') {
      timerRef.current = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [connectionStatus]);

  const joinVideoCall = () => {
    if (socketRef.current && roomId && appointmentId) {
      socketRef.current.emit('video-call:join', { roomId, appointmentId }, (response) => {
        if (response.success) {
          console.log('Joined video call:', response);
          if (response.participantCount === 1) {
            // First participant - create offer
            createPeerConnection(true);
          } else {
            // Second participant - wait for offer
            createPeerConnection(false);
          }
        } else {
          console.error('Failed to join video call:', response.error);
          setConnectionStatus('error');
        }
      });
    }
  };

  const createPeerConnection = (isInitiator) => {
    const peer = new SimplePeer({
      initiator: isInitiator,
      trickle: false,
      stream: localStream,
    });

    peerRef.current = peer;

    peer.on('signal', (signal) => {
      if (isInitiator) {
        socketRef.current?.emit('video-call:offer', { roomId, offer: signal });
      } else {
        socketRef.current?.emit('video-call:answer', { roomId, answer: signal });
      }
    });

    peer.on('stream', (stream) => {
      setRemoteStream(stream);
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = stream;
      }
    });

    peer.on('connect', () => {
      console.log('Peer connection established');
      setConnectionStatus('connected');
    });

    peer.on('error', (err) => {
      console.error('Peer connection error:', err);
      setConnectionStatus('error');
    });

    peer.on('close', () => {
      console.log('Peer connection closed');
      setConnectionStatus('ended');
    });
  };

  const handleOffer = ({ offer }) => {
    if (peerRef.current) {
      peerRef.current.signal(offer);
    }
  };

  const handleAnswer = ({ answer }) => {
    if (peerRef.current) {
      peerRef.current.signal(answer);
    }
  };

  const handleIceCandidate = ({ candidate }) => {
    if (peerRef.current) {
      peerRef.current.signal(candidate);
    }
  };

  const toggleMute = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOff(!videoTrack.enabled);
      }
    }
  };

  const toggleScreenShare = async () => {
    try {
      if (!isScreenSharing) {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
        });
        const screenTrack = screenStream.getVideoTracks()[0];
        
        if (peerRef.current) {
          peerRef.current.replaceTrack(
            localStream.getVideoTracks()[0],
            screenTrack,
            localStream
          );
        }
        
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = screenStream;
        }

        screenTrack.onended = () => {
          toggleScreenShare();
        };

        setIsScreenSharing(true);
      } else {
        const videoTrack = localStream.getVideoTracks()[0];
        if (peerRef.current && remoteStream) {
          peerRef.current.replaceTrack(
            peerRef.current.streams[0].getVideoTracks()[0],
            videoTrack,
            remoteStream
          );
        }
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = localStream;
        }
        setIsScreenSharing(false);
      }
    } catch (err) {
      console.error('Error toggling screen share:', err);
    }
  };

  const endCall = () => {
    if (peerRef.current) {
      peerRef.current.destroy();
    }
    socketRef.current?.emit('video-call:leave', { roomId });
    onEndCall();
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 bg-gray-900 flex flex-col items-center justify-center z-50">
      <div className="w-full max-w-6xl p-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-4 text-white">
          <h2 className="text-xl font-semibold">Video Consultation</h2>
          <div className="flex items-center gap-4">
            <span className={`px-3 py-1 rounded-full text-sm ${
              connectionStatus === 'connected' ? 'bg-green-500' :
              connectionStatus === 'error' ? 'bg-red-500' :
              'bg-yellow-500'
            }`}>
              {connectionStatus}
            </span>
            <span className="text-lg font-mono">{formatDuration(callDuration)}</span>
          </div>
        </div>

        {/* Video Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Local Video */}
          <div className="relative bg-gray-800 rounded-lg overflow-hidden aspect-video">
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
            {isVideoOff && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-700">
                <VideoOff className="w-16 h-16 text-gray-400" />
              </div>
            )}
            <div className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded text-white text-sm">
              You
            </div>
          </div>

          {/* Remote Video */}
          <div className="relative bg-gray-800 rounded-lg overflow-hidden aspect-video">
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
            {!remoteStream && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-700">
                <Video className="w-16 h-16 text-gray-400" />
              </div>
            )}
            <div className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded text-white text-sm">
              {connectionStatus === 'connected' ? 'Connected' : 'Waiting...'}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-center gap-4">
          <button
            onClick={toggleMute}
            className={`p-4 rounded-full ${
              isMuted ? 'bg-red-500' : 'bg-gray-700'
            } text-white hover:opacity-80 transition`}
          >
            {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>

          <button
            onClick={toggleVideo}
            className={`p-4 rounded-full ${
              isVideoOff ? 'bg-red-500' : 'bg-gray-700'
            } text-white hover:opacity-80 transition`}
          >
            {isVideoOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
          </button>

          <button
            onClick={toggleScreenShare}
            className={`p-4 rounded-full ${
              isScreenSharing ? 'bg-blue-500' : 'bg-gray-700'
            } text-white hover:opacity-80 transition`}
          >
            {isScreenSharing ? <MonitorOff className="w-6 h-6" /> : <Monitor className="w-6 h-6" />}
          </button>

          <button
            onClick={endCall}
            className="p-4 rounded-full bg-red-600 text-white hover:bg-red-700 transition"
          >
            <PhoneOff className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoCall;
