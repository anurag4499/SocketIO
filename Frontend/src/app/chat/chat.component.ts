import { Component, OnInit } from '@angular/core';
import { SocketService } from '../service/socket.service';
import { SocketUploadService } from '../service/socket-upload.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  standalone: true,
  imports: [FormsModule,CommonModule],
  styleUrls: ['./chat.component.css']
})
export class ChatComponent implements OnInit {
  message = '';
  messages: string[] = [];
  uploadProgress = 0;

  constructor(private socketService: SocketService,private socketUploadService:SocketUploadService) {}

  ngOnInit() {
    // Subscribe to incoming messages
    this.socketService.onMessage().subscribe((msg) => {
      this.messages.push(msg);
    });
  }

  send() {
    if (this.message.trim()) {
      this.socketService.sendMessage(this.message);
      this.message = '';
    }
  }

    async onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      console.log(`Uploading: ${file.name} (${file.size} bytes)`);
      await this.socketUploadService.uploadFile(file);
      alert('Upload complete!');
    }
  }
}

