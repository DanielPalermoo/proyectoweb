import { environment } from '../../../environments/environment';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-agenda',
  imports: [CommonModule],
  templateUrl: './agenda.html',
  styleUrl: './agenda.css',
})
export class Agenda implements OnInit{

  calendarUrl !: SafeResourceUrl;

  constructor(private sanitizer: DomSanitizer) {}

  ngOnInit(): void {
    const rawUrl = 'https://calendar.google.com/calendar/embed?src=' + encodeURIComponent(environment.googleCalendarId).replace('@', '%40') + '&ctz=America%2FArgentina%2FJujuy';
    this.calendarUrl = this.sanitizer.bypassSecurityTrustResourceUrl(rawUrl);
  }
}
