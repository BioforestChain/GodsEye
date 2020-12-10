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
import { defaultIfEmpty, tap } from 'rxjs/operators'
import dayjs from 'dayjs'

@Component({
  selector: 'node-list-stat',
  templateUrl: 'node-list-stat.html',
})
export class NodeListStat implements AfterViewInit, OnInit, OnDestroy {
  animationDuration = AnimationDuration
  // 当前查看的是第几个tab，从0开始
  viewIndex = 0

  rewardsTotal$ = this.nodeStatService.getRewardsTotal()

  alert$ = this.nodeStatService.getAlertCount()
  count = {
    running: 0,
    closed: 0,
    connecting: 0,
    all: 0,
  }
  rewards: number[] = []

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
  ngOnInit() {
    const s = this.nodeStatService.getStatNodeCount().subscribe((x) => {
      if (!x) {
        return
      }
      this.count = x
      this.updatePieGraph(this.charts[3])
    })
    this.subs.push(s)

    const s1 = this.nodeStatService.getRewards(dayjs().subtract(6, 'month').toDate().getTime()).subscribe((x) => {
      if (!x) {
        return
      }
      console.log(`updating line graph`)
      this.rewards = x
      // 1周、6周、6个月
      const oneWeek = x.length < 7 ? x.length : 7
      const sixWeek = x.length < 42 ? x.length : 42
      const sixMonth = x.length < 180 ? x.length : 180

      this.updateLineGraph(this.charts[0], this.getDates(oneWeek), x.slice(oneWeek))
      this.updateLineGraph(this.charts[1], this.getDates(sixWeek), x.slice(sixWeek))
      this.updateLineGraph(this.charts[2], this.getDates(sixMonth), x.slice(sixMonth))
    })
    this.subs.push(s1)
    // const s2 = this.nodeStatService.ALERT_COUNT.subscribe((x) => (this.alert = x))
    // this.subs.push(s2)
    // const s3 = this.nodeStatService.REWARDS_TOTAL.subscribe((x) => (this.rewardsTotal = x))
    // this.subs.push(s3)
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
        len = 180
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
