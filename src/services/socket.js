import { AppState } from 'react-native';
import { io } from "socket.io-client";
import NetInfo from '@react-native-community/netinfo';

class SocketManager {
    constructor() {
        this.socket = null;
        this.isConnected = false;
        this.shouldReconnect = true;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.netInfoUnsubscribe = null;

        this.setupEventListeners();
    }

    setupEventListeners() {
        // Handle app state changes
        AppState.addEventListener('change', this.handleAppStateChange);

        // Handle network connectivity changes
        NetInfo.addEventListener(this.handleConnectionChange);
    }

    connect = (url, options = {}) => {
        const defaultOptions = {
            reconnection: false, // We'll handle reconnection manually
            autoConnect: false,
            transports: ['websocket'],
            ...options
        };

        this.socket = io(url, defaultOptions);

        this.socket.on('connect', () => {
            this.isConnected = true;
            this.reconnectAttempts = 0;
        });

        this.socket.on('disconnect', (reason) => {
            this.isConnected = false;
            if (this.shouldReconnect) {
                this.attemptReconnect();
            }
        });

        this.socket.on('error', (error) => {
            console.log('Socket error:', error);
        });

        this.socket.connect();
    }

    handleAppStateChange = (nextAppState) => {
        if (nextAppState === 'active') {
            // App came to foreground - reconnect if needed
            if (!this.isConnected && this.shouldReconnect) {
                this.attemptReconnect();
            }
        } else if (nextAppState.match(/inactive|background/)) {
            // App going to background - disconnect gracefully
            this.disconnect();
        }
    }

    handleConnectionChange = (state) => {
        if (state.isConnected && !this.isConnected && this.shouldReconnect) {
            this.attemptReconnect();
        }
    }

    attemptReconnect = () => {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            setTimeout(() => {
                if (this.socket && !this.isConnected && this.shouldReconnect) {
                    this.socket.connect();
                }
            }, 2000 * this.reconnectAttempts); // Exponential backoff
        }
    }

    disconnect = () => {
        this.shouldReconnect = false;
        if (this.socket) {
            this.socket.disconnect();
        }
    }

    reconnect = () => {
        this.shouldReconnect = true;
        this.attemptReconnect();
    }

    // Clean up when component unmounts
    destroy = () => {
        AppState.removeEventListener('change', this.handleAppStateChange);
        if (this.netInfoUnsubscribe) this.netInfoUnsubscribe();
        this.disconnect();
        this.socket = null;
    }
}

export const socketManager = new SocketManager();