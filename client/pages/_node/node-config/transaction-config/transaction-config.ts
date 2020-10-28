import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { FormBuilder, FormControl, FormGroup, FormGroupDirective, Validators, AbstractControl } from '@angular/forms'
import { Subscription } from 'rxjs'
import { NodeConfigService } from '@pages/_node/node-config/node-config.service'
import { ConfigForm } from '@helpers/decorators'
import { LoadingController } from '@ionic/angular'
import { NodeConfigHelper } from '../node-config-helper'

@Component({
  selector: 'transaction-config',
  templateUrl: 'transaction-config.html',
})
@ConfigForm('transactionConfig')
export class TransactionConfig implements OnInit, OnDestroy {
  @ViewChild(FormGroupDirective) formDirective
  get enableReceiveVote() {
    return this.form.get('receiveVoteEnable').value
  }
  set enableReceiveVote(v) {
    this.handleToggleChange('receiveVoteEnable', v)
  }
  get enableAutoVote() {
    return this.enableReceiveVote && this.form.get('autoVote.enable').value
  }
  set enableAutoVote(v) {
    this.handleToggleChange('autoVote.enable', v)
  }
  get useConfigFee() {
    return this.enableAutoVote && this.form.get('autoVote.useConfigFee').value
  }
  set useConfigFee(v) {
    this.handleToggleChange('autoVote.useConfigFee', v)
  }
  get enablePriorRecommendedNumber() {
    return this.enableAutoVote && this.form.get('autoVote.priorRecommendedNumber').value
  }
  set enablePriorRecommendedNumber(v) {
    this.handleToggleChange('autoVote.priorRecommendedNumber', v)
  }
  get canSubmit() {
    return this.form.status === 'VALID'
  }

  lastValidConfigValue = 0
  form = new FormGroup({
    minFeePerByte: this.fb.group({
      numerator: new FormControl(0.00653595,[Validators.min(0.00653595)]),
      denominator: new FormControl(1, [Validators.required]),
    }),
    receiveVoteEnable: new FormControl(true),
    maxTransactionLimitForVote: new FormControl(5700000, [Validators.required, Validators.min(1)]),
    transactionsLimitPerBlock: new FormControl(128000, [Validators.required, Validators.min(1)]),
    autoVote: this.fb.group({
      enable: new FormControl(true),
      useConfigFee: new FormControl(true),
      fee: new FormControl(100, [Validators.required, Validators.min(100)]),
      priorRecommendedNumber: new FormControl(true),
      maxNumberOfRecommended: new FormControl(57, [Validators.required, Validators.min(1)]),
      numberOfRounds: new FormControl(100, [Validators.required, Validators.min(1)]),
      minBeSelectProductivity: new FormControl(5, [Validators.required, Validators.min(1), Validators.max(100)]),
      productivityPercent: new FormControl(40, [Validators.required, Validators.min(1), Validators.max(80)]),
      forgedBlocksPercent: new FormControl(30, [Validators.required, Validators.min(1), Validators.max(80)]),
      applyTxPercent: new FormControl(10, [Validators.required, Validators.min(1), Validators.max(80)]),
      votePercent: new FormControl(10, [Validators.required, Validators.min(1), Validators.max(80)]),
      newDelegatePercent: new FormControl(5, [Validators.required, Validators.min(1), Validators.max(80)]),
    }),
  })
  constructor(
    private fb: FormBuilder,
    private nodeConfigService: NodeConfigService,
    private loadingController: LoadingController,
    private helper: NodeConfigHelper
  ) {}
  config
  configSub: Subscription
  percents: AbstractControl[] = []
  async ngOnInit() {
    this.nodeConfigService.configObservable.subscribe(config => {
      this.config = config
      if (config) {
        this.helper.setupForm(this.form, config.transactionConfig)
        ;['receiveVoteEnable', 'autoVote.enable', 'autoVote.useConfigFee', 'autoVote.priorRecommendedNumber'].reverse().forEach(x => {
          this.handleToggleChange(x, this.form.get(x).value)
        })
      }
    })
    const autoVoteFG = this.form.controls['autoVote'] as FormGroup
    this.percents.push(autoVoteFG.controls['productivityPercent'])
    this.percents.push(autoVoteFG.controls['forgedBlocksPercent'])
    this.percents.push(autoVoteFG.controls['applyTxPercent'])
    this.percents.push(autoVoteFG.controls['votePercent'])
    this.percents.push(autoVoteFG.controls['newDelegatePercent'])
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
    const total = this.percents.map(x => parseInt(x.value)).reduce((acc, cur) => acc + cur)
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
  ngOnDestroy() {
    if (this.configSub) this.configSub.unsubscribe()
  }
  handleToggleChange(name: string, checked) {
    switch (name) {
      case 'receiveVoteEnable':
        {
          this.helper.setControlFor(
            this.form,
            x => {
              return !['transactionsLimitPerBlock', 'minFeePerByte', 'receiveVoteEnable'].includes(x)
            },
            checked
          )

          this.enableAutoVote = checked
          this.useConfigFee = checked
          this.enablePriorRecommendedNumber = checked
        }
        break
      case 'autoVote.enable':
        {
          this.useConfigFee = checked
          this.enablePriorRecommendedNumber = checked
        }
        break
      case 'autoVote.useConfigFee':
        {
          const fg = this.form.get('autoVote') as FormGroup
          this.helper.setControlFor(fg, x => x === 'fee', checked)
        }
        break
      case 'autoVote.priorRecommendedNumber':
        {
          const fg = this.form.get('autoVote') as FormGroup
          this.helper.setControlFor(
            fg,
            x => {
              return x.endsWith('Percent') || x === 'numberOfRounds' || x === 'minBeSelectProductivity' || x === 'maxNumberOfRecommended'
            },
            checked
          )
        }
        break
    }
  }

  save() {
    const transactionConfig = this.form.value
    this.nodeConfigService.save({ transactionConfig })
  }
}
