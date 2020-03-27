import { animate, trigger, state, style, transition } from '@angular/animations'

export const slideInOutAnimation =
  trigger('routeAnimation', [
    state('*',
      style({
        transform: 'translateX(0)',
      }),
    ),
    transition(':enter', [
      style({
        transform: 'translateX(-100%)',
      }),
      animate('.5s linear'),
    ]),
    transition(':leave', [
      animate('.5s linear', style({
        transform: 'translateX(100%)',
      })),
    ]),
  ])

