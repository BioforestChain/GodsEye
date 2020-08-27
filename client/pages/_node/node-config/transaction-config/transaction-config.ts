import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { FormBuilder, FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { Subscription } from 'rxjs'
import { NodeConfigService } from '@pages/_node/node-config/node-config.service'

@Component({
  selector: 'transaction-config',
  templateUrl: 'transaction-config.html',
})
export class TransactionConfig implements OnInit, OnDestroy {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    minFeePerByte: this.fb.group({
      numerator: new FormControl(1),
      denominator: new FormControl(153, [Validators.required]),
    }),
    receiveVoteEnable: new FormControl(true),
    maxTransactionLimitForVote: new FormControl(5700000, [Validators.required]),
    transactionsLimitPerBlock: new FormControl(128000, [Validators.required]),
    autoVote: this.fb.group({
      enable: new FormControl(true),
      useConfigFee: new FormControl(true),
      fee: new FormControl(100, [Validators.required]),
      priorRecommendedNumber: new FormControl(true),
      maxNumberOfRecommended: new FormControl(57, [Validators.required]),
      numberOfRounds: new FormControl(100, [Validators.required]),
      minBeSelectProductivity: new FormControl(5, [Validators.required]),
      productivityPercent: new FormControl(40, [Validators.required]),
      forgedBlocksPercent: new FormControl(30, [Validators.required]),
      applyTxPercent: new FormControl(10, [Validators.required]),
      votePercent: new FormControl(10, [Validators.required]),
      newDelegatePercent: new FormControl(5, [Validators.required]),
    }),
  })
  constructor(
    private fb: FormBuilder,
    private nodeConfigService: NodeConfigService,
  ) {
  }
  config
  configSub: Subscription
  async ngOnInit() {
    this.nodeConfigService.configObservable.subscribe(config => {
      this.config = config
      if (config) this.form.setValue(config.transactionConfig)
    })
  }
  ngOnDestroy() {
    if (this.configSub) this.configSub.unsubscribe()
  }
  save() {
    if (this.form.status === 'INVALID') return
    const transactionConfig = this.form.value
    this.nodeConfigService.save({ transactionConfig })
  }
}
