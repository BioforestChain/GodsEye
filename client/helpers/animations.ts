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

export const appearDisappearAnimation =
  trigger('submenuAnimation', [
    state('*',
      style({
        marginLeft: 0,
        opacity: 1
      }),
    ),
    transition(':enter', [
      style({
        marginLeft: '-12.34666rem'
      }),
      animate('.2s linear'),
    ]),
    transition(':leave', [
      animate('.2s linear', style({
        opacity: 0,
        marginLeft: '-12.34666rem'
      })),
    ]),
  ])

export const fadeAnimation = trigger('fadeAnimation', [
  state('true', style({
    opacity: 0,
    display: 'none'
  })),
  state('false', style({
    opacity: 1,
    display: 'block'
  })),
  transition('* => *', animate("250ms ease-in-out")),
]);
// export const submenuRouterAnimation =
//   trigger('routeAnimation', [
//     state('*',
//       style({
//         opacity: 1,
//       }),
//     ),
//     transition(':enter', [
//       style({
//         opacity: 0,
//       }),
//       animate('2s linear'),
//     ]),
//     transition(':leave', [
//       animate('2s linear', style({
//         opacity: 0,
//       })),
//     ]),
//   ])
