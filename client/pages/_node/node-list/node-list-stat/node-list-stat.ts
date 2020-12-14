import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController, NavController } from '@ionic/angular'
import { NodeService } from '@pages/_node/node.service'
import { Confirm } from '@helpers/confirm'
import echarts from 'echarts'
import { DatePipe, formatDate, NumberFormatStyle } from '@angular/common'
import { AnimationDuration, NODE_LIST_TYPE } from '@helpers/constants'
import { NodeStatService, StatNode } from '@pages/_node/node-stat.service'
import { Observable, from, of, timer, iif, interval } from 'rxjs'
import { map, catchError, delay, repeat, take, tap, filter, mergeMap, debounce } from 'rxjs/operators'
import { getTimeAgo } from '@helpers/utils'
import { AmountEulerPipe } from '@pipes/amount-euler/amount-euler'

@Component({
  selector: 'node-list-stat',
  templateUrl: 'node-list-stat.html',
})
export class NodeListStat {
  rewardsTotal
  rewardsYesterday

  alert$ = this.nodeStatService.getAlertCount()
  count$: Observable<StatNode>

  rewards
  chainInfo = this.appService.getChainInfo()

  @ViewChild('graphLine') graphLine
  @ViewChild('graphPie') graphPie

  // 用于存储echarts实例和缓存用
  chartLine
  chartPie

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

  getRewardsYesterday() {
    return this.nodeStatService.getRewardsList(getTimeAgo(1, 'day')).pipe(map((x) => x.map((x) => x.reward).reduce((acc, cur) => acc + cur)))
  }
  // 节点收益统计
  getRewardsTotal() {
    const fetchRewardsTotal = this.api.getNodeStatRewardTotal({ gensisBlockSignature: this.chainInfo.gensisBlockSignature })

    return from(fetchRewardsTotal).pipe(
      map((res) => {
        if (res.code !== 0) {
          throw new Error(res.message)
        }
        return BigInt(res.data.profit)
      }),
      catchError((err) => of(BigInt(0)))
    )
  }
  // 收益数据,通常图表展示用
  getRewardsSummary(timestamp: number) {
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
        return res.data/*.map((x) => {
          return [x.profitTime, parseFloat(AmountEulerPipe.transform(x.profit))]
        })*/
      }),
      catchError((err) => of([]))
    )
  }
  @asyncLoadingGenerator()
  async reload() {
    this.rewards = await this.getRewardsSummary(getTimeAgo(6, 'month')).toPromise()
    this.rewardsTotal = await this.getRewardsTotal().toPromise()
    this.rewardsYesterday = await this.getRewardsYesterday().toPromise()
    this.renderGraph()
  }

  private createLineGraph(el: ElementRef) {
    // const { clientWidth, clientHeight } = el.nativeElement
    const c = echarts.init(el.nativeElement)

    return c
  }
  private updateLineGraph(chart) {
    console.log(this.rewards)
    if (!chart) {
      return
    }
    const xAxisData = this.rewards.map(item => formatDate(item.profitTime, 'MM.dd', 'en-US'))
    const data = this.rewards.map(item => parseFloat(AmountEulerPipe.transform(item.profit)))
    const axisLine = {
      lineStyle: {
        color: '#8F939A',
        fontSize: '1rem',
      },
    }
    chart.setOption({
      grid: {
        left: '15%',
        top: '15%',
        bottom: '15%'
      },
      dataZoom: [
        {
          type: 'inside',
        },
      ],
      tooltip: {
        trigger: 'axis',
        extraCssText: 'background: #364AFE; opacity: .8',
        // formatter: function(obj,cc,dd) {
        //   const item = obj[0].data
        //   return `时间：${formatDate(item[0], 'MM.dd', 'en-US')}<br/>收益：${item[1]}`
        // }
        formatter: '收益：{c}',
      },
      xAxis: {
        // minInterval: 24 * 3600 * 1000,
        type: 'category',
        // axisLabel: {
        //   formatter: (value) => formatDate(value, 'MM.dd', 'en-US'),
        // },
        data: xAxisData,
        // data: ['11.11','11.12','11.13','11.14','11.15','11.16','11.17','11.18','11.19',],
        axisLine,
        splitLine: {
          show: false
        }
      },
      yAxis: {
        type: 'value',
        name: '收益',
        nameTextStyle: {
          color: '#8F939A',
          fontSize: 11,
          fontWeight: 'bold',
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
          // data: ['1231','1212','3333','1111','3333','5555','11','1212', '566'],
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
          // emphasis: {
          //   itemStyle: {
          //     color: '#fff',
          //     borderColor: '#364AFE',
          //     borderWidth: 2,
          //   },
          //   label: {
          //     show: true,
          //     fontSize: 14,
          //     position: [-50, -28],
          //     backgroundColor: '#364AFE',
          //     color: '#fff',
          //     padding: [4, 18],
          //     borderRadius: [12, 12, 0, 12],
          //   },
          // },
        },
      ],
    })
    chart.hideLoading()
  }
  // private getDates(count) {
  //   const dates = []
  //   const d = Date.now()
  //   for (let i = 0; i < count; i++) {
  //     const day = 24 * 3600 * 1000 * (count - i)
  //     // dates.push(formatDate(d - day, 'M.dd', 'en-US'))
  //     dates.push(new Date(d - day))
  //   }
  //   return dates
  // }

  private createPieGraph(el: ElementRef) {
    // const { clientWidth, clientHeight } = el.nativeElement
    const c = echarts.init(el.nativeElement)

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

  private updatePieGraph(chart, stat: StatNode) {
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
      { name: '正在运行', value: stat.running, itemStyle: { color: '#364AFE' } },
      { name: '连接中', value: stat.connecting, itemStyle: { color: '#FF9135' } },
      { name: '已关闭', value: stat.closed, itemStyle: { color: '#CED3DB' } },
    ].map((x) => ({ ...x, ...seriesDataStyle }))
    chart.setOption({
      series: [{ data }],
    })
    chart.hideLoading()
  }

  destroyCharts() {
    if (this.chartPie) {
      this.chartPie.dispose()
    }
    if (this.chartLine) {
      this.chartLine.dispose()
    }
    this.chartPie = null
    this.chartLine = null
  }
  renderGraph() {
    let len = getTimeAgo(6, 'month') //6个月前到现在的天数
    const totalLen = this.rewards.length

    if (!this.chartLine) {
      len = totalLen < len ? totalLen : len
      // const categories = this.getDates(len)
      // const data = this.rewards.slice(this.rewards.length - len)
      this.chartLine = this.createLineGraph(this.graphLine)
      this.chartLine.showLoading()
      this.updateLineGraph(this.chartLine)
    }

    if (!this.chartPie) {
      this.chartPie = this.createPieGraph(this.graphPie)
      this.count$ = this.nodeStatService.getStatNodeCount().pipe(
        tap((x) => {
          this.updatePieGraph(this.chartPie, x)
        })
      )
    }
  }
}
