import { Component, OnInit } from '@angular/core';
import { NotificationService } from './core/services/notification.service';
import { GoogleSignIn } from '@capawesome/capacitor-google-sign-in';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false
})
export class AppComponent implements OnInit {

  constructor(private notificationService: NotificationService) {}

  async ngOnInit() {
    await GoogleSignIn.initialize({
      clientId: '428262645736-f2oqii355anviu55fjtcvr7rie9dolt2.apps.googleusercontent.com'
    });

    await this.notificationService.initPush();
  }
}