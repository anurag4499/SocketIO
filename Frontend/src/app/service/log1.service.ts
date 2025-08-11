import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { io, Socket } from 'socket.io-client';

@Injectable({ providedIn: 'root' })
export class LogService {
  private socket!: Socket;
  private logLines: string[] = [];
  private logSubject = new BehaviorSubject<string[]>([]);
  logs$ = this.logSubject.asObservable();

  connect() {
    this.socket = io('http://localhost:3000'); // backend URL

    this.socket.on('log-update', (data: string) => {
      const newLines = data.split('\n').filter(l => l.trim());
      newLines.forEach(line => {
        this.logLines.push(line);
        if (this.logLines.length > 10) this.logLines.shift();
      });
      this.logSubject.next([...this.logLines]);
    });
  }
}
