import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core'
import './node-config-disk.scss'
import { ViewWillEnter, ViewWillLeave, NavController, LoadingController } from '@ionic/angular'
import { debounceTime, last, takeLast } from 'rxjs/operators'
import { Subscription } from 'rxjs'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { NodeService } from '@pages/_node/node.service'
import { Router, ActivatedRoute } from '@angular/router'
import { AbstractControl, FormControl, Validators, FormGroup } from '@angular/forms'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { SnackBar } from '@helpers/snackbar'

@Component({
  selector: 'node-config-disk',
  templateUrl: 'node-config-disk.html',
})
export class NodeConfigDisk implements OnInit, ViewWillEnter, ViewWillLeave, AfterViewInit, OnDestroy {
  diskPaths: { name: string; ctrl: AbstractControl; removing: boolean; index: number }[] = []
  diskPrefix = 'diskKey'
  form = new FormGroup({})
  nodeListSub
  node
  chainInfo = this.appService.getChainInfo()
  constructor(
    private api: Api,
    private appService: AppService,
    private route: ActivatedRoute,
    private nav: NavController,
    private snackBar: SnackBar,
    private nodeService: NodeService,
    private loadingController: LoadingController
  ) {}
  get canSubmit() {
    if (this.diskPaths.length === 0) {
      return false
    }
    return this.form.status === 'VALID'
  }
  addDiskPath(value?: string) {
    const c = new FormControl('', [Validators.required])
    const index = this.diskPaths.length + 1
    const name = `${this.diskPrefix}_${index}`
    const item = { name, ctrl: c, removing: false, index }
    this.diskPaths.splice(0, 0, item)
    if (value) {
      c.setValue(value)
    }
    this.form.addControl(name, c)
  }

  deleteDiskPath(name: string) {
    const idx = this.diskPaths.findIndex(x => x.name === name)
    if (idx >= 0) {
      this.diskPaths.splice(idx, 1)
      this.form.removeControl(name)
    }
  }
  @asyncLoadingGenerator()
  async handleSubmit() {
    const clearPath = Object.keys(this.form.value).map(k => this.form.value[k])
    const res = await this.api.setSystemConfig({
      hostname: this.node.hostname,
      magic: this.node.magic,
      port: this.node.port,
      data: {
        verifyKey: '',
        verifyType: '001',
        config: {
          diskMonitorConfig: {
            clearPath,
          },
        },
      },
    })
    if (res.code === 0) {
      this.snackBar.success('设置成功')
      this.reloadConfig(this.node)
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  ngOnInit() {}
  ionViewWillEnter() {
    const host = this.route.snapshot.paramMap.get('host')
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(nodeList => {
      const node = nodeList.find(item => item.hostname === host)
      if (node) {
        this.node = node
        this.reloadConfig(node)
      }
    })
  }
  @asyncLoadingGenerator()
  async reloadConfig(node) {
    const res = await this.api.getSystemConfigInfoDetail({
      hostname: node.hostname,
      port: node.port,
      magic: node.magic,
      data: {
        verifyType: '001',
        verifyKey: '',
      },
    })
    const { diskMonitorConfig } = res.data.data
    const { clearPath } = diskMonitorConfig
    this.diskPaths = []
    for (const k in this.form.controls) {
      this.form.removeControl(k)
    }
    this.form.updateValueAndValidity()
    for (const p of clearPath) {
      this.addDiskPath(p)
    }
  }
  ionViewWillLeave() {
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
  }

  ngAfterViewInit() {}
  ngOnDestroy() {}
}

// {
//   "//": "矿机配置，可更改",
//   "//chainPort": "端口号",
//   "chainPort": {
//   "turnserver": 19001,
//     "system_websocket_port": 19003,
//     "clusterLock": 19004,
//     "grpc": 19005,
//     "update_service_port": 19007,
//     "service_port": 19009,
//     "mongodb": 19010,
//     "comlink_port": 19019
// },
//   "transactionConfig": {
//   "//receiveVoteEnable": "是否接收投票",
//     "receiveVoteEnable": true,
//     "//minFeePerByte": "最小固定手续费/ 交易转账fee*字节长度 = 交易所需要的最小费用",
//     "minFeePerByte": {
//     "numerator": 1,
//       "denominator": 153
//   },
//   "//maxTransactionLimitForVote": "每轮可处理的最大投票交易数",
//     "maxTransactionLimitForVote": 5700000,
//     "//transactionsLimitPerBlock": "区块事件阈值",
//     "transactionsLimitPerBlock": 128000,
//     "//autoVote": "自动投票",
//     "autoVote": {
//     "enable": true,
//       "useConfigFee": false,
//       "fee": "100",
//       "//priorRecommendedNumber": "是否优先保证推荐人个数",
//       "priorRecommendedNumber": true,
//       "//maxNumberOfRecommended": "选出的推荐人数量上限",
//       "maxNumberOfRecommended": 57,
//       "//numberOfRounds": "选取的区块范围, 最近的 100 轮",
//       "numberOfRounds": 100,
//       "//productivityPercent": "在线率占比",
//       "productivityPercent": {
//       "numerator": 40,
//         "denominator": 100
//     },
//     "//forgedBlocksPercent": "打块数量占比",
//       "forgedBlocksPercent": {
//       "numerator": 30,
//         "denominator": 100
//     },
//     "//applyTxPercent": "打包交易数量占比",
//       "applyTxPercent": {
//       "numerator": 15,
//         "denominator": 100
//     },
//     "//votePercent": "上一轮的得票率占比",
//       "votePercent": {
//       "numerator": 10,
//         "denominator": 100
//     },
//     "//newDelegatePercent": "新受托人占比",
//       "newDelegatePercent": {
//       "numerator": 5,
//         "denominator": 100
//     },
//     "//minBeSelectProductivity": "最小可被推荐得账户在线率",
//       "minBeSelectProductivity": {
//       "numerator": 5,
//         "denominator": 100
//     }
//   }
// },
//   "//coreForProcess": "进程数量：处理交易的进程数、处理账户的进程数、处理未处理交易的进程数",
//   "coreForProcess": {
//   "forceUseConfig": true,
//     "//coreNumForDealTransaction": "推荐 cpu 数相同",
//     "coreNumForDealTransaction": 1,
//     "//coreNumForMemInfo": "推荐 cpu 数的 1/5",
//     "coreNumForMemInfo": 1,
//     "//coreNumForUntreatedTrs": "推荐 cpu 数的 1/5",
//     "coreNumForUntreatedTrs": 1
// },
//   "//logConfig": "日志配置",
//   "logConfig": {
//   "//consoleLogLevel": "控制台日志等级",
//     "consoleLogLevel": "info",
//     "//fileLogLevel": "文件日志等级",
//     "fileLogLevel": "info",
//     "//fileLogLimit": "日志大小限制(b)",
//     "fileLogLimit": 104857600,
//     "//fileLogBackup": "备份日志时分割的份数",
//     "fileLogBackup": 100,
//     "//fileLogDateExpire": "日志过期时间",
//     "fileLogDateExpire": false,
//     "//fileLogDaysToKeep": "日志保存时间",
//     "fileLogDaysToKeep": 30
// },
//   "networkConfig": {
//   "grpcEnable": true
// },
//   "//forging": "打块配置：打块账户的密钥",
//   "forging": {
//   "secrets": [
//     {
//       "secret": "scan pass carpet coral pumpkin spell present decrease veteran text flower pioneer top speak jaguar wreck ask always hazard good know gift uncle frost"
//     },
//     {
//       "secret": "upgrade jump sugar congress glare expect other firm morning donate motor pride minute frame amount chimney wood gallery twelve barely dose blame convince enhance"
//     },
//     {
//       "secret": "boost scorpion peanut output undo useful trash burden custom party click offer leisure magnet obscure drop gather blind predict walk since strike thumb minimum"
//     },
//     {
//       "secret": "trim demise duck obtain afford track forget shuffle stay draft pulp license update decrease proof move come detect annual worry umbrella type robust frozen"
//     },
//     {
//       "secret": "labor shoe ripple inquiry loan embrace leg addict scheme tent that mixed mirror hockey credit swarm dizzy clap blast step silly ice thank devote"
//     },
//     {
//       "secret": "shoe dinner doll copper merit layer chunk logic treat polar measure program bunker chef usage behave verb fiscal original digital soldier beef diet topic"
//     },
//     {
//       "secret": "jeans cushion salute amount trouble aerobic cube cupboard comfort advance total aim acoustic blanket taste own hair rain sibling profit bunker enforce label three"
//     },
//     {
//       "secret": "possible cube arrow force unaware kind industry law all more actress audit host derive dad deny claw leg until omit tragic kidney bunker horn"
//     },
//     {
//       "secret": "ridge amateur moon warrior stairs meadow puppy novel fuel trim simple pig crowd trigger comfort guide blossom frog fringe monitor snap immune hybrid song"
//     },
//     {
//       "secret": "model brush soft lake food develop elegant frog coast order sheriff culture orphan honey depart zone select return traffic inherit trim anxiety twice inform"
//     },
//     {
//       "secret": "joke engine front stairs horse shield proud motion sun net person index draw cement blast soul guilt cargo initial inquiry inspire cute regret educate"
//     },
//     {
//       "secret": "shock list sweet violin next subway essence final high toward ugly income submit thumb goat force harvest once rapid evidence match forget symptom rack"
//     },
//     {
//       "secret": "wood unique man resource syrup resource three gasp legend magnet spike cotton vendor tissue beyond asthma deal evoke combine exist melody pig acquire alone"
//     },
//     {
//       "secret": "above way deer garage length life people sweet either screen bonus zebra knee clown aim prize crystal elephant similar regular bundle question point possible"
//     },
//     {
//       "secret": "pass second gas frost bright wheel kind insane clock fabric render scout unlock side agent solar art mandate menu right victory company amused frog"
//     },
//     {
//       "secret": "observe legal stone monster rate sting display purpose issue cabin shine speak help dinosaur invite coin enter scare obtain panel digital old voyage boost"
//     },
//     {
//       "secret": "asset shoe merry cry soldier avocado pen only subject width rapid garbage grief already million uncle rate inhale loyal bunker canyon divert witness fence"
//     },
//     {
//       "secret": "rate square april cable avoid velvet shift sound usual chapter execute club rural ankle crazy fury area denial adapt risk physical scan ignore perfect"
//     },
//     {
//       "secret": "win avoid creek vacuum reveal plastic salute unable punch tissue indoor clarify winner coyote trend crop casino dignity island horse injury choose flock royal"
//     },
//     {
//       "secret": "domain topic okay clean artwork soda panel heart silly light celery report appear glare crater evolve bless pool penalty arrive dice hope pioneer bone"
//     },
//     {
//       "secret": "abstract leg sadness people quantum edit anchor auction congress exhaust kite corn warfare suggest charge security business loud ostrich fit kid voyage inside cloth"
//     },
//     {
//       "secret": "normal now either mail trigger oppose develop impact blue oyster defy traffic off sell hour alter gate sponsor bomb vessel clean rack floor deliver"
//     },
//     {
//       "secret": "city gossip uncle mandate appear pluck grow uphold symbol genre vendor indicate foil rack focus jungle useless predict panic jaguar nothing foster noble tunnel"
//     },
//     {
//       "secret": "path emerge test bean stem enrich prison uncle mixture admit embark peasant hockey disorder pitch rough bulk stick maid mixture outside bench drink swim"
//     },
//     {
//       "secret": "blur eye elite economy lawn element marriage neglect hood leg increase meadow army pyramid sauce mom early vicious imitate word process pear eye focus"
//     },
//     {
//       "secret": "lake coach donate slab winter busy enact can market life auto treat gorilla glow muffin clap despair nature badge before system truth plunge move"
//     },
//     {
//       "secret": "angle deny extra remove curve outer wise addict age toilet lens turn brick cement illness cash modify toe exile bargain coil finger equal phone"
//     },
//     {
//       "secret": "stool tip soccer energy all memory solve chuckle catch disagree gift before fade rhythm sense provide mom asset error photo lecture private cost matrix"
//     },
//     {
//       "secret": "link flash very direct security female spare rival festival hollow conduct coconut title fitness choice stone fly profit panic old case hat voice guard"
//     },
//     {
//       "secret": "world dance spirit circle lunch crater biology gasp stable modify sand cry flat east almost space denial approve pretty little manage cash town sample"
//     },
//     {
//       "secret": "marine elite derive gun utility ocean estate buzz foil sphere early amount nothing corn eight sauce cart badge bid kite strategy symbol hotel episode"
//     },
//     {
//       "secret": "color horse lunar basic ladder proud cupboard secret asset list tell pear globe dog off aim home first elder test army badge naive east"
//     },
//     {
//       "secret": "fat brown evoke poem solar spare bench middle barely treat reform snow merry shrimp pause sock laundry sport risk attack neck tuna forward myth"
//     },
//     {
//       "secret": "picnic glimpse bronze history saddle jazz pool donate include ship arena rib bounce tank detail adapt color someone glare pattern rubber fan bacon screen"
//     },
//     {
//       "secret": "tunnel away silent connect envelope melody swamp chronic tray quick damp drift nerve other ill material bacon verify vibrant wage skirt resource lounge stadium"
//     },
//     {
//       "secret": "remind mixed minor unfold hundred merry secret retreat people pledge dust citizen park wall connect address trial shield attract taxi labor course win near"
//     },
//     {
//       "secret": "clog chimney evolve pitch maple trend mad lake bike fine rain road identify buyer member design bar baby absurd moon lecture balance cargo govern"
//     },
//     {
//       "secret": "floor giggle illegal option taste ribbon chest language force all present move sugar pool echo spy motion source enhance price common reduce solid tunnel"
//     },
//     {
//       "secret": "try brick cupboard mountain throw frost step afford father clap march call foil certain arrest cliff entry order village text hole reopen wood carbon"
//     },
//     {
//       "secret": "ensure limit supreme ceiling filter anchor island keen forget foster height cute display umbrella muscle melody salmon limb silk fine blouse adapt practice air"
//     },
//     {
//       "secret": "height candy diary mirror uniform meat exotic magnet actor income town diet blade bargain wreck style force proud success cotton they fitness hero side"
//     },
//     {
//       "secret": "avocado civil pulp enrich banana farm flavor left short carpet decorate shell reward knock staff tongue erase craft person banner bitter hurt zero neglect"
//     },
//     {
//       "secret": "pulp bamboo light swap album choice delay display chimney short theme embrace violin caught express message grit define excite goose elegant scorpion zone stem"
//     },
//     {
//       "secret": "cloud lab fetch wish cricket over repair avoid weather decline novel mesh joke furnace below goose great peace excite assume better problem offer little"
//     },
//     {
//       "secret": "royal purity front tonight casual orphan motor salt skill solid alley salad olive outdoor easily bicycle tank survey middle speed vendor turn shift venture"
//     },
//     {
//       "secret": "hurry hawk over settle eternal exit olympic tree rug multiply canal eight second school dice brisk fit surge pigeon into jump balance heart blame"
//     },
//     {
//       "secret": "glory erosion pumpkin deal grab fancy flee ecology sibling gift typical distance object debate conduct brand garbage brick unaware fox apart output rose veteran"
//     },
//     {
//       "secret": "weapon ladder valid office grocery olympic digital build brisk token aisle horror equip brief moral merry forest night already legal robust sell claim wealth"
//     },
//     {
//       "secret": "novel aunt solve abuse grow space dress excess siren penalty absurd crunch chimney absurd endorse finger chat firm boost idea once video tattoo transfer"
//     },
//     {
//       "secret": "agree cinnamon orient like throw cave giggle dream vanish fossil vast inmate orange tourist cute coconut super donate moment either base novel cook inside"
//     },
//     {
//       "secret": "industry alpha million runway say matter captain hero fade hole phone anger limit plate bacon cinnamon crumble crumble transfer syrup early coral twelve tone"
//     },
//     {
//       "secret": "fork garment cactus supreme uncover when prefer mule brain unveil exile lake reflect pulp buddy mom stomach food better gap chat garden mean athlete"
//     },
//     {
//       "secret": "river cruel meat office story health laptop wild juice crush uncle setup remain tattoo opera awesome pattern shuffle apple electric prosper fence present match"
//     },
//     {
//       "secret": "fragile reject struggle record sleep force once cost record movie fan viable exotic ten will evoke truth meadow toy music arrest person business harvest"
//     },
//     {
//       "secret": "arrow dial manual grocery salute family adapt layer mimic surprise beyond coil category gesture nasty mixture above borrow mosquito seminar soon coconut stage body"
//     },
//     {
//       "secret": "smoke produce theme lab atom border trap tobacco soldier flash idea pave gossip jungle arm ask profit month banner fluid pyramid salmon diary amazing"
//     },
//     {
//       "secret": "below bonus pill prevent upgrade develop medal genuine fitness cube enemy town swim drill cement marriage casino dad practice page trick diet illegal police"
//     },
//     {
//       "secret": "escape shaft october main library snow fury alone demand work number muscle message slot armed custom dawn alone search isolate erase unfair scheme wing"
//     },
//     {
//       "secret": "tackle lava stool cousin dress head math report wide bicycle flat half clog round arrest impose armor shove sock okay narrow slot adjust first"
//     },
//     {
//       "secret": "ancient crew glory intact enroll toy comic taste risk into index fortune first tiger physical gas whisper route broccoli joke congress leg grid cycle"
//     },
//     {
//       "secret": "brain deny pulp adapt need mercy play birth color ladder denial other offer travel melody bag theory drive detect vacant chunk know cause ozone"
//     },
//     {
//       "secret": "champion young machine album input raven slice poem inform man palm enlist scrub private country social seven cabin elevator evolve abuse million cream crew"
//     },
//     {
//       "secret": "add moon noise practice scene actor general nasty journey glimpse must display chronic pact solve shallow accident vicious suffer river stand glide describe leisure"
//     },
//     {
//       "secret": "visual divert fantasy reward baby submit fever source night social awful manage tornado silly nest expect ensure hazard foot number weasel swear adapt garden"
//     },
//     {
//       "secret": "slender aisle miracle mimic helmet rubber claw check upper taste wire lake tunnel scheme develop talent all chef destroy allow claim draft equal clerk"
//     },
//     {
//       "secret": "cup swear vault aerobic submit puzzle camera work stomach push vibrant buddy bachelor clog wife you build misery feel garment mother river tribe roast"
//     },
//     {
//       "secret": "head island judge rely betray raven pass steak marble economy sketch pave tail tattoo one enhance vault cliff deer pause toilet absent energy almost"
//     },
//     {
//       "secret": "cereal roast ticket clarify picture thank merge rally blast bag wide shrug famous hover fee bone junk denial dirt helmet roof saddle infant capable"
//     },
//     {
//       "secret": "minimum mimic fly win valley cash mosquito genuine exotic reason toward royal omit tiny slim naive help duty link noodle smile squirrel hire buyer"
//     },
//     {
//       "secret": "toast love rude breeze charge reduce happy explain cry eye surround canvas swallow say impact crush glide hope radar legal own base arrive obey"
//     },
//     {
//       "secret": "frame kidney donkey lazy symptom buyer talk hello purpose obey noodle toy caught job chapter broom alcohol scrub oppose joke later seven negative punch"
//     },
//     {
//       "secret": "rally soul battle right crane index drive bike climb tank mule list fragile angle lion arch host plug object coin panic oval dad load"
//     },
//     {
//       "secret": "total object clever rose topple fit fame barely angle wrist next collect easily install hotel kind image aware enhance release law clean tuition option"
//     },
//     {
//       "secret": "woman sentence cabbage woman vault mandate honey parade earn angry flame inflict fault picnic night chest small bitter expire duty focus belt vault put"
//     },
//     {
//       "secret": "pair bounce patient autumn damage dish finger grass silver measure license holiday tortoise whale knife peasant confirm emotion chapter shaft motor vehicle cave impose"
//     },
//     {
//       "secret": "toward foam best truly coil purse bone shallow truck symptom what armed crystal stumble plate fault poverty deputy toy damp bubble betray follow swift"
//     },
//     {
//       "secret": "poem before nominee bulk pride parade rack embark arctic sausage secret business unfold walk denial sound cousin soon despair wedding brave toast jealous quantum"
//     },
//     {
//       "secret": "attract below remember nominee canvas before demand absent kiwi agree refuse dry obtain knife sample cabbage tongue address hurdle discover impulse century remind cricket"
//     },
//     {
//       "secret": "result patrol budget release profit bridge undo mother nominee digital flash model issue post noodle smile athlete program small left goose cage mail scissors"
//     },
//     {
//       "secret": "picnic length planet inside warfare ordinary category pony coin warrior join novel capable absent favorite rich clean next enhance coconut zone seven grape annual"
//     },
//     {
//       "secret": "lady draft south video oppose true castle turkey because win bid group bus morning raw omit boy echo cruel include pilot film sort ramp"
//     },
//     {
//       "secret": "forward before tent weasel poet ecology assist mesh lyrics winner ramp isolate soccer embrace feel forget salt second limit borrow mass walk flock fold"
//     },
//     {
//       "secret": "wood police public notice twice subway dose ginger album radar helmet term orange that infant wife matter duck select fiscal hunt divert lady priority"
//     },
//     {
//       "secret": "winter burger auction orange today accuse assume save color artefact bonus stand choose miss double crowd bulb gun fatal enrich essence subway practice captain"
//     },
//     {
//       "secret": "flee rapid bird trend rent student olive narrow raw ecology slush wish day improve blame alone cliff unfair reunion merry cabin puppy dirt journey"
//     },
//     {
//       "secret": "rent icon voice orphan nominee slide shiver slogan diagram hour pyramid attack spawn reunion industry illegal script purity clerk soup issue wall sail path"
//     },
//     {
//       "secret": "alter hero inform refuse feature guitar thumb bottom refuse caution increase refuse desk dance child shaft tell document lens chalk keep cart same fossil"
//     },
//     {
//       "secret": "behind tell nephew share decline pill couple ivory silly bounce undo portion address wonder human eagle pill bounce fiction luggage mouse stock material crash"
//     },
//     {
//       "secret": "cart equal strategy very town river course edge small erode violin remain reform scorpion odor drip build trophy aware zebra unveil equal jeans bird"
//     },
//     {
//       "secret": "pretty huge copy again across inform excuse release since burst spray display rib shock pond luxury one tool dumb scrap pizza album okay pledge"
//     },
//     {
//       "secret": "dutch humor pepper cave slogan vanish absorb merit pen bid decrease level chuckle ride job harbor lonely cash awake broom erosion tattoo fatal diary"
//     },
//     {
//       "secret": "meat engine blouse maid live best apple latin rough act goat clerk ladder foam live blue witness embody system recycle cup marble amused water"
//     },
//     {
//       "secret": "entry reopen quick inflict appear foam chest spider artefact satoshi fringe cluster twist hill crime novel vault protect term virtual news unique merit future"
//     },
//     {
//       "secret": "remind hard argue keep brown primary clap silk grass snap pen fancy party maid shy size rent always creek analyst mix adjust country bicycle"
//     },
//     {
//       "secret": "fog region clean room mammal debate because pencil wrestle sure priority royal castle industry code solve rich riot destroy axis execute bulb ceiling ancient"
//     },
//     {
//       "secret": "love swarm buzz east blouse pave media invite kind violin jelly refuse voice sword derive lion census circle asset idle staff lab oppose orange"
//     },
//     {
//       "secret": "shrimp local act arrange idle book ship again calm penalty private summer whale give grain three oyster where dumb just wisdom atom over problem"
//     },
//     {
//       "secret": "license mountain practice neutral have ginger engage crunch about decide december lonely rack report speak injury rate correct grape cannon original blanket supreme atom"
//     },
//     {
//       "secret": "subway assault impose citizen miss organ fee nephew police custom thank cruise atom typical palace melt canoe bench trust earth dwarf fitness verify trend"
//     },
//     {
//       "secret": "naive ecology prefer detail this original weather garage home panic vanish today believe develop volume uniform acoustic exist pyramid poet faint poem detail nephew"
//     },
//     {
//       "secret": "sort over wave loop joke space shy impulse media shop laugh such super board kid ten midnight you october tiny alley lobster assist capable"
//     },
//     {
//       "secret": "knock tray cereal arrange gaze wet tattoo empty winner magnet author civil curve random stone luxury visa depart holiday fresh inherit unable inhale cushion"
//     },
//     {
//       "secret": "finish vibrant cattle dry program clump throw fiction awake enact special coin initial first merit melody toss edit rule observe change tribe own try"
//     },
//     {
//       "secret": "toy ketchup iron cotton hobby advice ankle where soap dune favorite run august club ordinary shell state state side silver vocal ceiling cute banner"
//     },
//     {
//       "secret": "cinnamon trophy frown witness oblige because pizza awake give mutual hurt orphan any cross have manual calm chimney pluck measure rather hunt split brand"
//     },
//     {
//       "secret": "sort sign time exchange crystal paper bonus private fancy vicious insane arch turn hard normal fly legal crane sight bubble human situate moment buzz"
//     },
//     {
//       "secret": "pelican erode butter now napkin pulse mimic record sport update curtain casual plug segment person couple outer olympic term resource little penalty keen treat"
//     },
//     {
//       "secret": "pact banana jealous twin north bright flash behind limb drum differ common journey climb cotton indoor lady senior slogan olive approve maximum clump fit"
//     },
//     {
//       "secret": "skin phone web there strong diagram interest bachelor issue wide air harbor music quantum ability daughter that review water promote buyer wire company wide"
//     },
//     {
//       "secret": "violin random grab swarm pave dumb analyst ozone issue grit cargo demise excuse exact cactus roast memory parrot impact expect often hold gospel expect"
//     },
//     {
//       "secret": "leisure festival ugly cruel expire lunar ten where wing wreck display cloth scrap museum tube fee half rain reopen answer win neck bomb bag"
//     },
//     {
//       "secret": "business firm reflect before ridge bounce keen special hidden film wash ensure captain stem flame second firm affair casino rude recipe social slogan pet"
//     },
//     {
//       "secret": "learn east letter dizzy segment obscure shove reopen upset impact sort fun sing trade cinnamon regret aunt citizen beach truly drift eternal cube stamp"
//     },
//     {
//       "secret": "very found ice guilt what inform arm relief reopen talent traffic drill flash inner donate salad vote scout ghost desk alter later cycle suffer"
//     }
//   ]
// },
//   "//startConfig": "启动参数",
//   "startConfig": {
//   "useCheckPoint": true,
//     "numberOfReservedCheckPoint": 7,
//     "//peers": "节点配置：初始连接节点 ip ",
//     "peers": {
//     "list": [],
//       "maxChannelNumber": 120
//   },
//   "//generateBlockEnable": "开启是否打块，true：开始打块，false：停止打块",
//     "generateBlockEnable": true,
//     "//remark": "区块备注",
//     "remark": ""
// },
//
//   "//reqCheckWhiteList": "请求限制白名单",
//   "reqCheckWhiteList": {
//   "35.194.160.104": true,
//     "127.0.0.1": true
// },
//   "//mongoDb": "数据库配置：支持外部连接、端口号、用户名、密码、查询限制、数据库路径、数据库日志路径",
//   "mongoDb": {
//   "externalConnection": true,
//     "user": {
//     "user": "",
//       "pwd": ""
//   },
//   "//limitPerQuery": "分页查询一次性最大查询条数",
//     "limitPerQuery": 10000,
//     "//cmdLimitPerQuery": "命令行分页查询一次性最大查询条数",
//     "cmdLimitPerQuery": 20,
//     "//limitPerInsert": "分页插入一次性最大插入条数",
//     "limitPerInsert": 10000,
//     "dbPath": {
//     "win32": "chaindata\\db",
//       "linux": "chaindata/db",
//       "darwin": "chaindata/db",
//       "freebsd": "",
//       "aix": ""
//   },
//   "logPath": {
//     "win32": "chaindata\\log",
//       "linux": "chaindata/log",
//       "darwin": "chaindata/log",
//       "freebsd": "",
//       "aix": ""
//   }
// },
//
//   "//flowControlConfig": "流控配置:requestLimit为请求数限制，apiRequestLimit为接口请求次数，flowRequestLimit为流量请求量，count单位为b，time为限制时间，单位为ms，type=999代表不限制请求方式",
//   "flowControlConfig": {
//   "requestLimit": {
//     "count": 120,
//       "enable": false
//   },
//   "apiRequestLimit": {
//     "apiRequestInterface": {
//       "/api/system/": 100,
//         "/api/blocks/": 100
//     },
//     "enable": false
//   },
//   "flowRequestLimit": {
//     "count": 51200,
//       "enable": false,
//       "type": "999"
//   },
//   "//time": "设置单位时间(ms)内的统计",
//     "time": 60000,
//     "//requestLimitEnable": "是否开启流量控制",
//     "requestLimitEnable": true
// },
//   "//apiRequestBlackIp": "开启禁用了访问不存在的api的IP",
//   "apiRequestBlackIp": false,
//   "noticeConfig": {
//   "//emailSendCondition": "邮箱发送条件",
//     "sendCondition": {
//     "usageCPU": 0.9,
//       "usageDisk": 0.9,
//       "usageMemory": 0.9,
//       "missedBlocks": 5
//   },
//   "//sendIntervalTime": "邮箱发送间隔时间，单位小时",
//     "sendIntervalTime": 1
// },
//   "//interceptIllegalRequestEnable": "拦截非法请求",
//   "interceptIllegalRequestEnable": true,
//   "//serverMarketEnable": "开启服务市场",
//   "serverMarketEnable": true,
//   "//developerSDK": "开发者SDK配置参数",
//   "developerSDK": {
//   "eventTimeoutMS": 6000000
// },
//   "//miningMachineVersionName": "节点的版本名称",
//   "miningMachineVersionName": "BFChain ARK II",
//   "//diskMonitorConfig": "磁盘监控",
//   "diskMonitorConfig": {
//   "enable": true,
//     "//clearPathInfo": "监控磁盘路径",
//     "clearPathInfo": [
//     {
//       "path": "logs",
//       "clearWhenFreeSpaceLowerThan": 10
//     },
//     {
//       "path": "backup",
//       "clearSubFolders": true,
//       "clearWhenFreeSpaceLowerThan": 10
//     },
//     {
//       "path": "mongobackup",
//       "clearSubFolders": true,
//       "clearWhenFreeSpaceLowerThan": 10
//     }
//   ],
//     "//checkInterval": "检查时间间隔,单位小时",
//     "checkInterval": 1
// }
// }
