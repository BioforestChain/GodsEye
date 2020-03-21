import {Component, OnInit} from "@angular/core";
import { AppService } from '@app/app.service'

@Component({
  selector: 'index',
  templateUrl: 'index.html'
})
export class Index implements OnInit {
  constructor(private appService: AppService) {
  }

  ngOnInit() {
    console.log('homepage')
  }
}
