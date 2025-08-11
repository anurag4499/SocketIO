import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SocketService {
  private socket: Socket;

  constructor() {
    // Connect to backend server
    this.socket = io('http://localhost:3001');
  }

  // Send message to server
  sendMessage(message: string) {
    this.socket.emit('chat message', message);
  }

  // Listen for incoming messages
  onMessage(): Observable<string> {
    return new Observable(observer => {
      this.socket.on('chat message', (msg: string) => {
        observer.next(msg);
      });
    });
  }
}
