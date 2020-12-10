import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController, NavController } from '@ionic/angular'
import { NodeService } from '@pages/_node/node.service'
import { Confirm } from '@helpers/confirm'
import echarts from 'echarts'
import { DatePipe, formatDate } from '@angular/common'
import { AnimationDuration, NODE_LIST_TYPE } from '@helpers/constants'
import { NodeStatService } from '@pages/_node/node-stat.service'
import { Observable, from, of, timer, iif } from 'rxjs'
import { map, catchError, delay, repeat, take, tap, filter, mergeMap, debounce } from 'rxjs/operators'
import { getTimeAgo } from '@helpers/utils'

interface StatRewardsTotal {
  total: number
  yesterday: number
}

@Component({
  selector: 'node-list-stat',
  templateUrl: 'node-list-stat.html',
})
export class NodeListStat implements AfterViewInit, OnInit, OnDestroy {
  animationDuration = AnimationDuration
  // 当前查看的是第几个tab，从0开始
  viewIndex = 0

  rewardsTotal: StatRewardsTotal

  alert$ = this.nodeStatService.getAlertCount()
  count = {
    running: 0,
    closed: 0,
    connecting: 0,
    all: 0,
  }
  rewards: number[] = []
  chainInfo = this.appService.getChainInfo()

  // 图表命名从0~3依次表示tab的0~2，加底下的饼图3

  @ViewChild('graph0') graph0
  @ViewChild('graph1') graph1
  @ViewChild('graph2') graph2
  @ViewChild('graph3') graph3

  // 用于存储echarts实例和缓存用
  charts = [null, null, null, null]
  graphNodes = []
  subs = []
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private appService: AppService,
    private nav: NavController,
    private confirm: Confirm,
    private nodeStatService: NodeStatService,
    private loadingController: LoadingController
  ) {}
  ngAfterViewInit() {
    // 保证this.graph* 有值
    this.graphNodes = [this.graph0, this.graph1, this.graph2, this.graph3]
  }
  // 节点收益统计
  getRewardsTotal(): Observable<StatRewardsTotal> {
    const fetchRewardsTotal = this.api.getNodeStatRewardTotal({ gensisBlockSignature: this.chainInfo.gensisBlockSignature })

    return from(fetchRewardsTotal).pipe(
      map((res) => {
        if (res.code !== 0) {
          throw new Error(res.message)
        }
        const total = res.data.map((x) => x.profit).reduce((acc, cur) => acc + cur)
        const yesterday = res.data[res.data.length - 1].profit
        return { total, yesterday }
      }),
      catchError((err) => of({ yesterday: 0, total: 0 }))
    )
  }
  // 收益数据,通常图表展示用
  getRewardsSummary(timestamp: number): Observable<number[]> {
    const fetchRewards = this.api.getNodeStatRewardSummary({
      gensisBlockSignature: this.chainInfo.gensisBlockSignature,
      timestamp,
    })

    return from(fetchRewards).pipe(
      map((res) => {
        if (res.code !== 0) {
          throw new Error(res.message)
        }
        res.data.sort((a, b) => a.profitTime - b.profitTime)
        return res.data.map((x) => x.profit)
      }),
      catchError((err) => of([]))
    )
  }
  ngOnInit() {
    const s = this.nodeStatService.getStatNodeCount().subscribe((x) => {
      if (!x) {
        return
      }
      this.count = x
      this.updatePieGraph(this.charts[3])
    })
    this.subs.push(s)
  }
  ngOnDestroy() {
    while (this.subs.length > 0) {
      const d = this.subs.pop()
      if (d != null) {
        d.unsubscribe()
      }
    }
  }
  @asyncLoadingGenerator()
  async reload() {
    this.rewards = await this.getRewardsSummary(getTimeAgo(6, 'month')).toPromise()
    this.rewardsTotal = await this.getRewardsTotal().toPromise()

    this.renderGraph()
  }
  changeViewIndexTo(i: number) {
    this.viewIndex = i
    this.updateCurrentLineGraph()
  }
  // 渲染当前viewIndex页的图表
  private updateCurrentLineGraph() {
    const i = this.viewIndex
    let len = 0
    const totalLen = this.rewards.length

    // 根据viewIndex找要往前推算的天数
    switch (i) {
      case 0:
        len = 7
        break
      case 1:
        len = 42
        break
      case 2:
        len = getTimeAgo(6, 'month') //6个月前到现在的天数
        break
    }

    if (!this.charts[i]) {
      len = totalLen < len ? totalLen : len
      const categories = this.getDates(len)
      const data = this.rewards.slice(this.rewards.length - len)

      // 延迟渲染，看起来不那么卡
      setTimeout((_) => {
        this.charts[i] = this.createLineGraph(this.graphNodes[i])
        this.updateLineGraph(this.charts[i], categories, data)
      }, 100)
    }
  }
  private createLineGraph(el: ElementRef) {
    const { clientWidth, clientHeight } = el.nativeElement
    const c = echarts.init(el.nativeElement, undefined, { width: clientWidth, height: clientHeight })

    return c
  }
  private updateLineGraph(chart, categories, data) {
    if (!chart) {
      return
    }
    const axisLine = {
      lineStyle: {
        color: '#8F939A',
        fontSize: '1rem',
      },
    }
    chart.setOption({
      xAxis: {
        type: 'category',
        data: categories,
        axisLine,
      },
      yAxis: {
        type: 'value',
        name: '收益',
        nameTextStyle: {
          color: '#8F939A',
          fontSize: 11,
          fontWeight: 'bold',
          fontFamily: 'Microsoft YaHei',
        },
        axisLine,
        splitLine: {
          lineStyle: {
            type: 'dotted',
          },
        },
      },
      series: [
        {
          data,
          type: 'line',
          symbol: 'circle',
          itemStyle: {
            color: '#364AFE',
          },
          lineStyle: {
            color: '#364AFE',
            shadowBlur: 2,
            shadowColor: 'rgba(54,74,254,0.20)',
            shadowOffsetX: 3,
            shadowOffsetY: 3,
          },
          emphasis: {
            itemStyle: {
              color: '#fff',
              borderColor: '#364AFE',
              borderWidth: 2,
            },
            label: {
              show: true,
              fontSize: 14,
              position: [-50, -28],
              backgroundColor: '#364AFE',
              color: '#fff',
              padding: [4, 18],
              borderRadius: [12, 12, 0, 12],
            },
          },
        },
      ],
    })
    chart.hideLoading()
  }
  private getDates(count) {
    const dates = []
    const d = Date.now()
    for (let i = 0; i < count; i++) {
      const day = 24 * 3600 * 1000 * (count - i)
      dates.push(formatDate(d - day, 'M.dd', 'en-US'))
    }
    return dates
  }

  private createPieGraph(el: ElementRef) {
    const { clientWidth, clientHeight } = el.nativeElement
    const c = echarts.init(el.nativeElement, undefined, { width: clientWidth, height: clientHeight })

    c.setOption({
      series: [
        {
          type: 'pie',
          radius: ['50%', '70%'],
          startAngle: 270,
        },
      ],
    })
    return c
  }

  private updatePieGraph(chart) {
    if (!chart) {
      return
    }
    const seriesDataStyle = {
      label: { show: false },
      labelLine: {
        show: false,
      },
      emphasis: {
        label: { show: false },
        labelLine: { show: false },
      },
    }
    const data = [
      { name: '正在运行', value: this.count.running, itemStyle: { color: '#364AFE' } },
      { name: '连接中', value: this.count.connecting, itemStyle: { color: '#FF9135' } },
      { name: '已关闭', value: this.count.closed, itemStyle: { color: '#CED3DB' } },
    ].map((x) => ({ ...x, ...seriesDataStyle }))
    chart.setOption({
      series: [{ data }],
    })
    chart.hideLoading()
  }

  destroyCharts() {
    this.charts.forEach((x) => {
      if (x) {
        x.dispose()
      }
    })
    this.charts = this.charts.map((x) => null)
  }
  renderGraph() {
    this.updateCurrentLineGraph()
    if (!this.charts[3]) {
      this.charts[3] = this.createPieGraph(this.graphNodes[3])
      this.updatePieGraph(this.charts[3])
    }
  }
}
