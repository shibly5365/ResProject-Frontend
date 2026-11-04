import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

const getSocketBaseUrl = () => {
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5020/api";

  return apiUrl.replace(/^http/, "http").replace(/\/api\/?$/, "");
};

const SOCKET_BASE = getSocketBaseUrl();

// Shared Socket.IO connection
const createAdminSocket = (token) => {
  return io(SOCKET_BASE, {
    auth: {
      token,
    },
    transports: ["websocket"],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });
};

// ==========================================
// Admin Orders Socket
// ==========================================

export const useAdminOrderSocket = ({ token, onMessage }) => {
  const socketRef = useRef(null);

  useEffect(() => {
    if (!token) return;

    const socket = createAdminSocket(token);
    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("✅ Admin Orders Socket Connected:", socket.id);
    });

    // Backend must emit this event
    socket.on("admin:orders:update", (data) => {
      onMessage?.(data);
    });

    socket.on("connect_error", (error) => {
      console.error("❌ Admin Orders Socket Error:", error.message);
    });

    socket.on("disconnect", (reason) => {
      console.log("🔌 Admin Orders Socket Disconnected:", reason);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token, onMessage]);
};

// ==========================================
// Admin Tables Socket
// ==========================================

export const useAdminTableSocket = ({ token, onMessage }) => {
  const socketRef = useRef(null);

  useEffect(() => {
    if (!token) return;

    const socket = createAdminSocket(token);
    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("✅ Admin Tables Socket Connected:", socket.id);
    });

    // Backend must emit this event
    socket.on("admin:tables:update", (data) => {
      onMessage?.(data);
    });

    socket.on("connect_error", (error) => {
      console.error("❌ Admin Tables Socket Error:", error.message);
    });

    socket.on("disconnect", (reason) => {
      console.log("🔌 Admin Tables Socket Disconnected:", reason);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token, onMessage]);
};
