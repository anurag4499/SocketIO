import { Routes } from '@angular/router';
import { ChatComponent } from './chat/chat.component';
import { LogComponent } from './log/log.component';
import { BrowserComponent } from './browser/browser.component';

export const routes: Routes = [
    {path: 'chat', component: ChatComponent},
     { path: 'log', component: LogComponent },
  { path: 'browser', component: BrowserComponent },
];
