import { animate, trigger, state, style, transition } from '@angular/animations'
import { createAnimation } from '@ionic/angular'
import { AnimationDuration } from '@helpers/constants'

export const enterLeaveAnimation = trigger('enterLeave',[
  state('leave',style({
    transform:'translateX(100%)'
  })),
  state('enter',style({
    transform:'translateX(0)'
  })),
  transition('enter=>leave',[animate(`${AnimationDuration} linear`)]),
  transition('leave=>enter',[animate(`${AnimationDuration} linear`)]),
])

export const stepAnimation = trigger('stepTrigger', [
  transition(':increment', [style({ transform: 'translateX(100%)' }), animate('.15s')]),
  transition(':decrement', [style({ transform: 'translateX(-100%)' }), animate('.15s')]),
])

export const slideInOutAnimation = trigger('routeAnimation', [
  state(
    '*',
    style({
      transform: 'translateX(0)',
    })
  ),
  transition(':enter', [
    style({
      transform: 'translateX(100%)',
    }),
    animate('.5s linear'),
  ]),
  transition(':leave', [
    animate(
      '.5s linear',
      style({
        transform: 'translateX(-100%)',
      })
    ),
  ]),
])

const enterAnimation = (el) => {
  const wrapper = createAnimation()
    .addElement(el.querySelector('.modal-wrapper')!)
    .beforeStyles({ transform: 'translateX(100%)', opacity: 1 })
    .fromTo('transform', 'translateX(100%)', 'translateX(0)')
  return createAnimation().addElement(el).easing('ease').duration(500).addAnimation(wrapper)
}
const leaveAnimation = (el) => enterAnimation(el).direction('reverse')
export const animations = {
  modalEnter: enterAnimation,
  modalLeave: leaveAnimation,
}
