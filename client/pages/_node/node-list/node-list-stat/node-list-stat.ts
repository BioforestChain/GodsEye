import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController, NavController } from '@ionic/angular'
import { NodeService } from '@pages/_node/node.service'
import { Confirm } from '@helpers/confirm'
import echarts from 'echarts'
import { DatePipe, formatDate } from '@angular/common'

@Component({
  selector: 'node-list-stat',
  templateUrl: 'node-list-stat.html',
})
export class NodeListStat implements AfterViewInit {
  rewardTotal = 0
  rewardYesterdayTotal = 0
  // 当前查看的是第几个tab，从0开始
  viewIndex = 0

  alert = {
    disk: 5,
    cpu: 83,
    missedBlock: 5,
    memory: 90,
  }
  lineRenderingContexts: {
    categories: string[]
    data: any[]
  }[] = [
    {
      categories: this.getDates(7),
      data: new Array(7).fill(0).map((x) => Math.round(Math.random() * 100)),
    },
    {
      categories: this.getDates(42),
      data: new Array(42).fill(0).map((x) => Math.round(Math.random() * 100)),
    },
    {
      categories: this.getDates(180),
      data: new Array(180).fill(0).map((x) => Math.round(Math.random() * 100)),
    },
  ]

  // 图表命名从0~3依次表示tab的0~2，加底下的饼图3

  @ViewChild('graph0') graph0
  @ViewChild('graph1') graph1
  @ViewChild('graph2') graph2
  @ViewChild('graph3') graph3

  // 用于存储echarts实例和缓存用
  charts = [null, null, null, null]
  graphNodes = []
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private appService: AppService,
    private nav: NavController,
    private confirm: Confirm,
    private nodeService: NodeService,
    private loadingController: LoadingController
  ) {}
  ngAfterViewInit() {
    // 保证this.graph* 有值
    this.graphNodes = [this.graph0, this.graph1, this.graph2, this.graph3]
  }
  @asyncLoadingGenerator()
  async reload() {
    this.renderGraph()
  }
  changeViewIndexTo(i: number) {
    this.viewIndex = i
    if (!this.charts[i]) {
      const { categories, data } = this.lineRenderingContexts[i]
      setTimeout((_) => {
        this.charts[i] = this.renderLineGraph(this.graphNodes[i], categories, data)
      }, 100)
    }
  }
  private renderLineGraph(el: ElementRef, categories, data) {
    const { clientWidth, clientHeight } = el.nativeElement
    const c = echarts.init(el.nativeElement, undefined, { width: clientWidth, height: clientHeight })
    const axisLine = {
      lineStyle: {
        color: '#8F939A',
        fontSize: '1rem',
      },
    }

    c.setOption({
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
          fontFamily: 'Microsoft YaHei'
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
    return c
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

  private renderPieGraph(el: ElementRef, data) {
    const { clientWidth, clientHeight } = el.nativeElement
    const c = echarts.init(el.nativeElement, undefined, { width: clientWidth, height: clientHeight })

    c.setOption({
      series: [
        {
          type: 'pie',
          radius: ['50%', '70%'],
          startAngle: 270,
          data,
        },
      ],
    })
    return c
  }
  destroyCharts() {
    this.charts.forEach((x) => {
      if (x) {
        x.dispose()
      }
    })
    this.charts=this.charts.map(x=>null)
  }
  renderGraph() {
    let i = 0
    if (!this.charts[i]) {
      const { categories, data } = this.lineRenderingContexts[i]
      this.charts[i] = this.renderLineGraph(this.graphNodes[i], categories, data)
    }
    if (!this.charts[3]) {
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
        { name: '正在运行', value: 5, itemStyle: { color: '#364AFE' }, ...seriesDataStyle },
        { name: '连接中', value: 2, itemStyle: { color: '#FF9135' }, ...seriesDataStyle },
        { name: '已关闭', value: 3, itemStyle: { color: '#CED3DB' }, ...seriesDataStyle },
      ]
      this.charts[3] = this.renderPieGraph(this.graphNodes[3], data)
    }
  }
}
