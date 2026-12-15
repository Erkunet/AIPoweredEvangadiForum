/**
 * Socket Service Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { io } from 'socket.io-client';
const SOCKET_URL = import.meta.env.VITE_API_BASE_URL ||
    'http://localhost:3777';
/**
 * Create Socket for this module's workflow.
 */
export const createSocket = token => {
    return io(SOCKET_URL, {
        auth: {
            token,
        },
        autoConnect: false,
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        timeout: 10000,
    });
};
