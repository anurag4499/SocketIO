import { Component, OnInit } from '@angular/core';
import { LogService } from '../service/log1.service';


@Component({
  selector: 'app-log',
  templateUrl: './log.component.html',
  styleUrls: ['./log.component.css']
})
export class LogComponent implements OnInit {
  logs: string[] = [];
  constructor(private logService: LogService) {}
  ngOnInit() {
    this.logService.logs$.subscribe((data: string[]) => this.logs = data);
    this.logService.connect();
  }
}
