import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

const getSocketBaseUrl = () => {
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5020/api";

  return apiUrl.replace(/\/api\/?$/, "");
};

const SOCKET_BASE = getSocketBaseUrl();

export const useWaiterTableSessionSocket = ({ token, onMessage }) => {
  const socketRef = useRef(null);

  useEffect(() => {
    if (!token) return;

    const socket = io(SOCKET_BASE, {
      auth: { token },
      transports: ["websocket"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Waiter Socket.IO connected:", socket.id);
    });

    socket.on("table_session_update", (data) => {
      onMessage?.(data);
    });

    socket.on("connect_error", (error) => {
      console.error("Table session socket failed:", error.message);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token, onMessage]);
};

export const useWaiterDisplaySocket = ({ token, onMessage }) => {
  const socketRef = useRef(null);

  useEffect(() => {
    if (!token) return;

    const socket = io(SOCKET_BASE, {
      auth: { token },
      transports: ["websocket"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Waiter display Socket.IO connected:", socket.id);
    });

    socket.on("new_order_alert", (data) => {
      onMessage?.({ type: "new_order_alert", data });
    });

    socket.on("order_ready_alert", (data) => {
      onMessage?.({ type: "order_ready_alert", data });
    });

    socket.on("connect_error", (error) => {
      console.error("Waiter display socket failed:", error.message);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token, onMessage]);
};
