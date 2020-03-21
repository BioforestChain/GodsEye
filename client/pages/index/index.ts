import {Component, OnInit} from "@angular/core";

@Component({
  selector: 'index',
  templateUrl: 'index.html'
})
export class Index implements OnInit {
  ngOnInit() {
    console.log('homepage')
  }
}
