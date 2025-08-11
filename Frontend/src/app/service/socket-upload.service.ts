import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';

@Injectable({
  providedIn: 'root'
})
export class SocketUploadService {
  private socket: Socket;

  constructor() {
    this.socket = io('http://localhost:3001');
  }

  uploadFile(file: File, chunkSize = 64 * 1024) { // 64 KB chunks
    return new Promise((resolve) => {
      this.socket.emit("start-upload", { fileName: file.name });

      const reader = new FileReader();
      let offset = 0;

      const readNextChunk = () => {
        const slice = file.slice(offset, offset + chunkSize);
        reader.readAsArrayBuffer(slice);
      };

      reader.onload = () => {
        if (reader.result) {
          this.socket.emit("upload-chunk", new Uint8Array(reader.result as ArrayBuffer));
          offset += chunkSize;
          if (offset < file.size) {
            readNextChunk();
          } else {
            this.socket.emit("end-upload");
          }
        }
      };

      this.socket.on("upload-complete", (data) => {
        resolve(data);
      });

      readNextChunk();
    });
  }
}
