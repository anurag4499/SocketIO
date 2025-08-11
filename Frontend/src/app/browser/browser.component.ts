import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-browser-control',
  templateUrl: './browser.component.html',
  standalone: true,
  styleUrls: ['./browser.component.css'],
  imports: [FormsModule,CommonModule],
  // 
})
export class BrowserComponent {
  browser = 'chrome';
  url = '';
  file = '';

  constructor(private http: HttpClient) {}

  openBrowser() {
    this.http.get(`/open-browser?browser=${this.browser}&url=${this.url}`, { responseType: 'text' })
      .subscribe(res => alert(res));
  }

  takeScreenshot() {
    this.http.get(`/take-screenshot?browser=${this.browser}&url=${this.url}&file=${this.file}`, { responseType: 'text' })
      .subscribe(res => alert(res));
  }

  closeBrowser() {
    this.http.get(`/close-browser?browser=${this.browser}`, { responseType: 'text' })
      .subscribe(res => alert(res));
  }
}
