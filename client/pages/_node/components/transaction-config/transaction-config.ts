import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { FormBuilder, FormControl, FormGroup, FormGroupDirective, Validators, AbstractControl } from '@angular/forms'
import { GetMinMaxScope } from '@helpers/utils';
import { Subscription } from 'rxjs'

@Component({
  selector: 'transaction-config',
  templateUrl: 'transaction-config.html',
})
export class TransactionConfig implements OnInit, OnDestroy {
  getMinMaxScope = GetMinMaxScope;
  @Input() mode = 'edit'
  @Input() set initConfig(config) {
    this.config = config
    this.initForm()
  }
  initForm() {
    this.form.patchValue(this.config.transactionConfig)
    this.form.markAsPristine()
    if (this.mode === 'view') this.form.disable()
  }
  @Input() save
  @ViewChild(FormGroupDirective) formDirective
  get enableReceiveVote() {
    return this.form.get('receiveVoteEnable').value
  }
  get enableAutoVote() {
    return this.enableReceiveVote && this.form.get('autoVote.enable').value
  }
  get useConfigFee() {
    return this.enableAutoVote && this.form.get('autoVote.useConfigFee').value
  }
  get enablePriorRecommendedNumber() {
    return this.enableAutoVote && this.form.get('autoVote.priorRecommendedNumber').value
  }
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  get formValue() {
    return { transactionConfig: this.form.value }
  }
  lastValidConfigValue = 0
  form = new FormGroup({
    minFeePerByte: this.fb.group({
      numerator: new FormControl(0.00653595, [Validators.required, Validators.min(0)]),
      denominator: new FormControl(1, [Validators.required]),
    }),
    receiveVoteEnable: new FormControl(true),
    maxTransactionLimitForVote: new FormControl(5700000, [Validators.required, Validators.min(0)]),
    transactionsLimitPerBlock: new FormControl(128000, [Validators.required, Validators.min(0)]),
    transactionSortMode: new FormControl(0, [Validators.required]),
    autoVote: this.fb.group({
      enable: new FormControl(true),
      useConfigFee: new FormControl(true),
      fee: new FormControl(100, [Validators.required, Validators.min(0)]),
      priorRecommendedNumber: new FormControl(true),
      maxNumberOfRecommended: new FormControl(57, [Validators.required, Validators.min(0)]),
      numberOfRounds: new FormControl(100, [Validators.required, Validators.min(0)]),
      minBeSelectProductivity: new FormControl(5, [Validators.required, Validators.min(0), Validators.max(100)]),
      productivityPercent: new FormControl(40, [Validators.required, Validators.min(0), Validators.max(80)]),
      forgedBlocksPercent: new FormControl(30, [Validators.required, Validators.min(0), Validators.max(80)]),
      applyTxPercent: new FormControl(10, [Validators.required, Validators.min(0), Validators.max(80)]),
      votePercent: new FormControl(10, [Validators.required, Validators.min(0), Validators.max(80)]),
      newDelegatePercent: new FormControl(5, [Validators.required, Validators.min(0), Validators.max(80)]),
    }),
  })
  constructor(private fb: FormBuilder) {}
  config
  configSub: Subscription
  percents: AbstractControl[] = []
  transactionSortModes = [
    { label: '手续费优先', value: 0 },
    { label: 'TPOW难度优先', value: 1 },
  ]
  async ngOnInit() {
    const autoVoteFG = this.form.controls['autoVote'] as FormGroup
    this.percents.push(autoVoteFG.controls['productivityPercent'])
    this.percents.push(autoVoteFG.controls['forgedBlocksPercent'])
    this.percents.push(autoVoteFG.controls['applyTxPercent'])
    this.percents.push(autoVoteFG.controls['votePercent'])
    this.percents.push(autoVoteFG.controls['newDelegatePercent'])
  }
  ngOnDestroy() {
    if (this.configSub) this.configSub.unsubscribe()
  }
  adjustRate(event, idx) {
    const ev = event.target.value
    let v: number = 0
    if (typeof ev === 'number') {
      v = ev
    } else {
      if (ev === '') {
        v = this.lastValidConfigValue
      } else {
        v = parseInt(ev.replace(/[^\d]/g, ''))
      }
    }
    if (v > 100) {
      v = 100
    }
    event.target.value = v
    this.percents[idx].setValue(v)
    this.doAdjustRate(event, idx + 1 === this.percents.length ? 0 : idx + 1, v)
  }
  doAdjustRate(event, idx: number, v: number) {
    const total = this.percents.map((x) => parseInt(x.value)).reduce((acc, cur) => acc + cur)
    const nextV = parseInt(this.percents[idx].value)
    if (total > 100) {
      let nv = nextV - (total - 100)
      if (nv < 0) {
        event.target.value = parseInt(event.target.value) + nv
        nv = 0
      }
      this.percents[idx].setValue(nv)
    } else if (total < 100) {
      let nv = nextV + (100 - total)
      if (nv > 100) {
        nv = 100
      }
      this.percents[idx].setValue(nv)
    }
  }

  submit() {
    if (!this.canSubmit) return
    this.save(this.formValue)
  }
}
