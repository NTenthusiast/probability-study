const $=s=>document.querySelector(s),app=$('#app'),storeKey='probability-study-2026-v1'
const chapters=[
['随机事件与概率','事件运算 · 古典与几何概型 · 容斥','计算小题','随机事件部分按小题复习。古典概型仍会使用排列组合。第 4 讲十二重计数不考，复杂分拆放在低优先级区。'],
['条件概率与独立性','全概率 · 贝叶斯 · 独立性 · 两个案例','明确有大题','能口述、能列式、能算后验。第 7 讲的两个案例是大矩阵乘法和隐私调查。主观概率、完全图着色不考。'],
['离散型随机变量','分布列 · 数字特征 · 四种常见分布','常见分布必考','重做分布表、编号估计与集卡。繁琐的期望理论证明、稀有事件和自助采样案例不考。'],
['连续型随机变量','密度 · 正态与指数 · 一维变换','密度必考','密度规范性、分布函数、指数和正态是重点。一维函数变换可能考，二维和差更重要。'],
['多维随机向量','边缘与条件 · 独立性 · 和差分布','和差必考','联合、边缘、独立可以放进同一道题。一般条件密度要会算。乘积、商的分布及正态条件分布公式不考。'],
['多维随机向量的数字特征','协方差 · 相关系数 · 条件期望 · 正态向量','相关必考','相关系数可能出现在综合题里。多维正态的定义和性质要会，二维密度的完整背诵要求较低。'],
['集中不等式与极限定理','概率界 · 大数定律 · 中心极限定理','概念与证明','掌握基础前三条和有界变量证明。Hölder 降低优先级。定理 7.7、7.8 的伯努利专门推导和 7.3 应用案例不考。两类极限定理按概念复习。'],
['数理统计基础与抽样分布','统计量 · 三大分布 · 五大抽样定理','抽样定理必考','重点是认出分布、写对自由度和上侧分位点。Beta、Gamma 及相关特殊分布专题不列入主线。'],
['参数估计','矩估计 · 极大似然 · 评价标准 · 区间估计','点估计重点','点估计练计算，区间估计掌握概念与枢轴变量法。第 29、30 讲的 EM 算法和贝叶斯估计不考，第二章贝叶斯公式仍要会。'],
['假设检验','检验思想 · 两类错误 · 两种方法','只考概念','选择、填空为主，不出大题。第 33 讲复杂检验不作计算要求。本章没有指定作业，另配 3 道概念自测。']]
const quiz=[
['连续型随机变量取某个指定值的概率为零，所以这个值绝不可能出现。',false,'单点概率为零不等于空事件。'],
['若两个互斥事件相互独立，至少一个事件的概率必须是 0。',true,'交概率为零，独立性要求两个概率的乘积也为零。'],
['期望的可加性必须以独立为前提。',false,'只要期望存在且有限，线性就成立。'],
['指数分布与几何分布都具有无记忆性。',true,'前者等待连续时间，后者等待离散试验次数。'],
['三角形区域上联合密度为常数，就能推出两个变量独立。',false,'截线长度会随另一变量改变，支持域也要检查。'],
['两个分量各自都服从正态且不相关，就一定独立。',false,'还需要联合正态等条件。令 X 标准正态，Y 为独立随机正负号乘 X，可得反例。'],
['只凭中心极限定理就能保证在 n 等于 30 时近似误差小于 1%。',false,'渐近收敛不自动给出有限样本的误差界。'],
['正态总体的样本均值与修正样本方差独立。',true,'这是从正态与卡方构造 t 的关键条件。'],
['无偏估计量一定一致。',false,'每次都只取第一项来估计总体均值，虽无偏，误差一般不会随样本量缩小。'],
['相同检验统计量、尾部和水平下，临界值法与 p 值法应给出一致结论。',true,'二者分别比较统计量和临界值、尾概率和显著性水平。']]
const L=Lessons.map(([n,title,ref,body,formula,ex,sol,target],i)=>({n:+n,title,ref,body,formula,ex,sol,target,i})), Q=Questions.map(([id,t,stem,hint,sol])=>({id,n:parseInt(id),type:t.replace(/^[!~]/,''),rank:t[0]==='!'?'skip':t[0]==='~'?'extra':'core',stem,hint,sol,refs:Refs[id]||[]}))
const by=id=>Q.find(q=>q.id===id),chL=n=>L.filter(l=>l.n===n),core=Q.filter(q=>q.rank==='core'),label=q=>q.n===10?'概念 '+q.id:q.id==='6.20b'?'6.20 乙':q.id==='6.20'?'6.20 甲':q.id
const keyCounts={core:'主线练习',extra:'低优先级',skip:'非主线专题'},esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fmt=s=>s.split('$').map((x,i)=>i%2?'<span class="math">'+katex.renderToString(x,{throwOnError:true,strict:'ignore',trust:false})+'</span>':esc(x)).join('')
function blank(){return {done:{},marks:{},notes:{},tests:{},last:0,prev:''}}
let state=blank(),timer
try{Object.assign(state,JSON.parse(localStorage.getItem(storeKey)||'{}'))}catch{}
function toast(s){$('#toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2400)}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(state))}catch{toast('浏览器未允许本地保存，请用页脚导出进度')}}
const btn=(href,s,c='btn')=>'<a href="#'+esc(href)+'" class="'+c+'">'+s+'</a>',act=(a,s,c='btn')=>'<button data-act="'+esc(a)+'" class="'+c+'">'+s+'</button>',tag=(s,c='')=>'<span class="tag '+c+'">'+s+'</span>',meter=(a,b)=>'<div class="meter"><span style="width:'+100*a/(b||1)+'%"></span></div>',two=x=>String(x).padStart(2,'0')
const chName=n=>chapters[n-1][0],done=l=>!!state.done[l.i],good=q=>state.marks[q.id]==='good',wrong=q=>state.marks[q.id]==='bad',learn=l=>'learn/'+l.n+'/'+l.i
function bell(mu=0,sigma=1,band=1.5,hero=false){
 const xx=i=>250+i*62, yy=i=>201-152/Math.sqrt(sigma)*Math.exp(-.5*((i-mu)/sigma)**2)
 const path=(a,b)=>Array.from({length:141},(_,j)=>{let x=a+(b-a)*j/140;return xx(x).toFixed(2)+','+yy(x).toFixed(2)}).join(' ')
 let a=mu-band,b=mu+band
 return '<svg viewBox="0 0 500 246" aria-label="正态密度曲线与区间面积" role="img"><defs><pattern id="grid" width="31" height="31" patternUnits="userSpaceOnUse" y="15"><path d="M31 0H0V31" fill="none" stroke="#659883" opacity=".19"/></pattern><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path d="M0 0V6" stroke="#309980" stroke-width="2" opacity=".45"/></pattern></defs><rect x="2" y="15" width="496" height="200" fill="url(#grid)"/><path d="M14 201H485 M250 22V209" stroke="#6f9f8e" fill="none"/><polygon points="'+xx(a)+',201 '+path(a,b)+' '+xx(b)+',201" fill="#9dd8bd" opacity=".46"/><polygon points="'+xx(a)+',201 '+path(a,b)+' '+xx(b)+',201" fill="url(#hatch)"/><polyline points="'+path(-3.8,3.8)+'" stroke="#0e715b" stroke-width="3.6" fill="none"/>'+[a,b].map(i=>'<path d="M'+xx(i)+' 201V'+yy(i)+'" stroke="#197963" stroke-dasharray="4 3"/>').join('')+'<circle cx="250" cy="'+yy(0)+'" r="5" fill="#e2a44b" stroke="#fff" stroke-width="2"/><g font-size="16" text-anchor="middle" fill="#265f53" font-family="Georgia,serif"><text x="250" y="225">0</text><text x="'+xx(a)+'" y="225">−'+band+'</text><text x="'+xx(b)+'" y="225">'+band+'</text><text x="480" y="222">x</text>'+(hero?'<text x="380" y="61" font-size="25" font-style="italic">X ∼ N(0, 1)</text>':'')+'</g></svg>'
}
function home(){
 let count=L.filter(done).length,g=core.filter(good).length,b=Q.filter(wrong).length,l=L[state.last]||L[0],next=done(l)?L.find(x=>!done(x))||l:l
 app.innerHTML='<section class="hero">'+bell(0,1,1.5,true)+'<div class="eyebrow">期末复习　 /　全 10 章</div><h1>概率论与数理统计</h1><p>从第一条定义到最后一道作业，按章节学，再按题型练。</p><div class="buttons">'+btn(learn(next),count||state.last?'继续学习　第 '+next.n+' 章 →':'从第一章开始　→','pri')+btn(state.prev?'practice/'+(state.prevMode||'all')+'/'+state.prev:'practice',state.prev?'继续刷题':'按题型刷题','light')+'</div></section><div class="layout"><section><div class="row section"><h2>复习路线</h2><small>33 次课　·　'+L.length+' 个知识点　·　16 次作业</small></div><div class="chapters">'+chapters.map(([name,desc,focus],i)=>{
 let n=i+1,ls=chL(n),d=ls.filter(done).length
 return '<a class="chapter" href="#'+learn(ls.find(x=>!done(x))||ls[0])+'"><span class="idx">'+(d===ls.length?'✓':two(n))+'</span><div><b>'+name+'</b>'+tag(focus,[2,5,6,8].includes(n)?'hot':'')+'<small>'+desc+'</small></div><div class="meta">'+d+' / '+ls.length+' 节</div><i>›</i></a>'
 }).join('')+'</div></section><aside><div class="card"><div class="row"><h3>我的进度</h3><small>本机保存</small></div><div class="ring" style="--p:'+Math.round(count/L.length*100)+'%"><b>'+Math.round(count/L.length*100)+'%</b></div><div class="row"><span>知识点已掌握</span><b>'+count+' / '+L.length+'</b></div>'+meter(count,L.length)+'<div class="row"><span>主线练习已通过</span><b>'+g+' / '+core.length+'</b></div>'+meter(g,core.length)+'<div class="row"><a href="#wrong">错题重练　→</a><b>'+b+' 题</b></div></div><div class="card asideNote"><h3>老师划的范围</h3><p>十章都有题。选择、填空、计算和证明都会出现。老师估计六成以上可能来自课本例题与作业，包括换数字或条件的题。</p><p class="dim">优先重做课堂例题与中等难度作业。章节标签提示侧重，不代表每个小节都必考。</p><p><a href="#guide">查看逐章范围与资料来源 →</a></p></div><div class="card"><h3>今日自测</h3><p id="daily"></p></div></aside></div>'
 let n=new Date().getDate()%10+1;$('#daily').innerHTML=quiz[n-1][0]+'<br>'+btn('learn/'+n+'/quiz','去判断 →','')
}
function side(n){return '<aside class="side"><div class="eyebrow">章节目录</div>'+chapters.map(([s],i)=>'<a href="#learn/'+(i+1)+'" class="'+(n===i+1?'active':'')+'">'+two(i+1)+'　'+s+'</a>').join('')+'</aside>'}
function test(n){
 let [q,right,ex]=quiz[n-1],v=state.tests[n]
 return '<div class="row"><h3>章末判断</h3><small>先独立判断，再查看解释</small></div><p>'+q+'</p><div class="buttons">'+act('judge:'+n+':1','正确',v===1?'pri':'btn')+act('judge:'+n+':0','错误',v===0?'pri':'btn')+'</div>'+(v===undefined?'':'<p>'+tag(!!v===right?'答对了':'再想一遍',!!v===right?'':'bad')+'　'+ex+'</p>')
}
function reading(n,focus){
 const ls=chL(n),l=ls.find(x=>String(x.i)===focus)||ls[0],ix=l.i
 state.last=ix;save()
 app.innerHTML='<div class="reader">'+side(n)+'<section><div class="title"><div class="eyebrow">第 '+two(n)+' 章　/　'+ls.length+' 个知识点</div><h1>'+chName(n)+'</h1><p>'+chapters[n-1][3]+'</p></div><div class="row"><span id="learncount"></span>'+act('expand','展开全部','')+'</div>'+ls.map(t=>'<details class="lesson" id="l'+t.i+'" '+(ix===t.i?'open':'')+'><summary><span class="num">'+(done(t)?'✓':n+'.'+(ls.indexOf(t)+1))+'</span>'+t.title+'</summary><div class="body"><div class="meta">第 '+t.ref+'　·　对应 '+(n===10?'概念自测':label(by(t.target)))+'</div><p>'+fmt(t.body)+'</p><div class="formula">'+fmt(t.formula)+'</div><div class="example"><b>例题</b>'+fmt(t.ex)+'<details><summary>展开解法</summary><p>'+fmt(t.sol)+'</p></details></div><div class="buttons">'+act('done:'+t.i,done(t)?'✓ 已掌握':'标记掌握','pri')+btn('practice/ch'+n+'/'+t.target,'练一道同类题')+(L[t.i+1]?btn(learn(L[t.i+1]),'下一节 →',''):'')+'</div></div></details>').join('')+([2,4,5,7].includes(n)?'<div class="card lab" id="lab"></div>':'')+'<div class="card quiz" id="quiz">'+test(n)+'</div><div class="row">'+btn('practice/ch'+n,'练习本章 '+core.filter(q=>q.n===n).length+' 题','pri')+(n<10?btn('learn/'+(n+1),'下一章 →'):btn('practice','进入作业刷题 →'))+'</div></section></div>'
 updateCount(n)
 document.querySelectorAll('.lesson').forEach(el=>el.ontoggle=()=>{if(el.open&&el.isConnected){state.last=Number(el.id.slice(1));save()}})
 if($('#lab'))lab(n)
 if(focus==='quiz')$('#quiz').scrollIntoView({block:'center'})
 else if(l!==ls[0])$('#l'+ix).scrollIntoView()
 if(innerWidth<=760) $('.side .active').parentElement.scrollLeft=$('.side .active').offsetLeft-40
}
function updateCount(n){$('#learncount').textContent='已掌握 '+chL(n).filter(done).length+' / '+chL(n).length}
function lab(n){
 const [title,variable,a,b,start]=({2:['贝叶斯实验 · 检测阳性可信吗','患病率（%）',1,50,5],4:['正态曲线 · 拖动区间端点','区间半宽（0.1 个标准差）',1,30,15],5:['几何法 · 两个均匀变量的和','阈值 z（每格 0.1）',0,20,9],7:['有限样本 · 比较概率界','样本量',10,500,100]})[n]
 $('#lab').innerHTML='<h3>'+title+'</h3><p id="view"></p><label>'+variable+'<input type="range" min="'+a+'" max="'+b+'" value="'+start+'"></label>'
 let slider=$('#lab input')
 slider.oninput=()=>{
 let x=+slider.value,z=x/10,percent=p=>(p*100).toFixed(2)+'%',s=''
 if(n===2){let t=95*x,f=5*(100-x);s='假设 10000 人，灵敏度 95%，假阳性率 5%。患病率为 '+x+'% 时，预计真阳性 '+t+' 人，假阳性 '+f+' 人。'+meter(t,t+f)+'阳性者真的患病的概率为 <b>'+percent(t/(t+f))+'</b>。'}
 if(n===4){let p=0;for(let i=0;i<500;i++)p+=Math.exp(-.5*((i+.5)*z/500)**2)*z/500*Math.sqrt(2/Math.PI);s=bell(0,1,z)+'标准正态落在 [−'+z+', '+z+'] 内的概率约为 <b>'+percent(p)+'</b>。'}
 if(n===5){let h=z<=1?'0,0 '+z+',0 0,'+z:'0,0 1,0 1,'+(z-1)+' '+(z-1)+',1 0,1';s='<svg viewBox="0 0 300 200"><g transform="translate(65 185) scale(165 -165)"><rect width="1" height="1" fill="#f0f5f2" stroke="#163b32" stroke-width=".009"/><polygon points="'+h+'" fill="#70bf9e"/></g><text x="42" y="25">1</text><text x="45" y="192">0</text><text x="239" y="191">1</text><text x="85" y="174">x + y ≤ '+z+'</text></svg>独立单位均匀变量之和不超过 '+z+' 的概率为 <b>'+percent(z<=1?z*z/2:1-(2-z)**2/2)+'</b>。绿色面积就是分布函数。'}
 if(n===7){let p=Math.min(1,25/x),r=Math.min(1,2*Math.exp(-.02*x));s='独立公平硬币抛 '+x+' 次，正面比例与 0.5 相差至少 0.1。两条上界都截到 1。<p>切比雪夫　'+percent(p)+'</p>'+meter(p,1)+'Hoeffding　'+percent(r)+meter(r,1)}
 $('#view').innerHTML=s
 };slider.oninput()
}
let group=[],current,mode,route
function pick(q){return q.refs.length?q.refs.map(([w,p])=>'作业 '+w+' · 第 '+p+' 页').join(' / '):'新增自测 · 无指定作业'}
function rank(q){return q.rank==='core'?(q.n===10?'概念自测':'作业改编'):keyCounts[q.rank]}
function practice(scope='core',id='',order='topic',errors=false){
 if(!/^(?:ch(?:[1-9]|10)|(?:core|all|skip|extra)(?:\.\d*){0,4})$/.test(scope))scope=errors?'all':'core'
 order='topic'
 mode=scope;route=errors?'wrong':'practice'
 let filter=errors?Q.filter(wrong):Q
 let [r,c,w,t,u]=scope.split('.')
 if(scope.startsWith('ch')){r='core';c=scope.slice(2)}
 if(errors&&scope==='all')r='all'
 let list=filter.filter(q=>(!c||+c===q.n)&&(!w||q.refs.some(x=>x[0]===+w))&&(r==='all'||r===q.rank))
 const types=[...new Set(list.map(q=>q.type))]
 const allTypes=[...new Set(Q.map(q=>q.type))]
 let type=t?allTypes[t-1]:''
 group=list.filter(q=>(!type||q.type===type)&&(!u||!good(q)))
 if(order==='topic')group.sort((a,b)=>allTypes.indexOf(a.type)-allTypes.indexOf(b.type))
 if(w)group.sort((a,b)=>a.n-b.n||parseFloat(a.id.split('.')[1])-parseFloat(b.id.split('.')[1]))
 current=group.find(q=>q.id===id)||group[0]
 let q=current,k=group.indexOf(q)
 function opts(key,items,v){return '<select id="'+key+'" aria-label="'+({chapter:'章节',week:'作业批次',type:'题型',status:'完成状态'})[key]+'">'+items.map(([id,s])=>'<option value="'+id+'" '+(String(id)===String(v||'')?'selected':'')+'>'+s+'</option>').join('')+'</select>'}
 function href(o){return route+'/'+scope+'/'+o.id+'/'+order}
 let page='<div class="title"><h1>'+(errors?'错题重练':'作业刷题')+'</h1><p>'+(errors?'标记为「已掌握」后移出错题本。':'16 次作业，152 个题次，150 道不同原题。主线按考查范围选题，另有 3 道假设检验自测。')+'</p></div>'
 if(!errors)page+='<div class="tabs">'+[['core','主线练习'],['all','全部题目'],['extra','低优先级'],['skip','非主线专题']].map(([a,s])=>act('rank:'+a,s+' '+(a==='all'?Q.length:Q.filter(o=>o.rank===a).length),r===a?'active':'')).join('')+'</div>'
 page+='<div class="filters">'+opts('chapter',[['','全部章节'],...chapters.map((a,i)=>[i+1,(i+1)+' · '+a[0]])],c)+opts('week',[['','全部作业'],...Array.from({length:16},(_,i)=>[i+1,'第 '+(i+1)+' 次作业'])],w)+opts('type',[['','全部题型'],...types.map(a=>[allTypes.indexOf(a)+1,a])],t)+opts('status',[['','全部进度'],[1,'尚未掌握']],u)+'</div>'
 page+='<div class="row"><small id="groupCount">已掌握 '+group.filter(good).length+' / '+group.length+' 题</small><div class="buttons">'+act('shuffle','随机一题','')+act('clear','清除筛选','')+'</div></div>'
 if(q){
 if(!errors){state.prev=q.id;state.prevMode=scope;save()}
 let status=good(q)?tag('已掌握'):wrong(q)?tag('待重练','bad'):''
 page+='<div class="layout qa"><section class="problem"><div class="row"><small>'+pick(q)+'　·　'+label(q)+'</small><small>'+(k+1)+' / '+group.length+'</small></div><h2>'+q.type+tag(rank(q),q.rank==='core'?'':'hot')+'<span id="mark">'+status+'</span></h2>'
 if(q.id==='9.23')page+='<div class="info">原作业密度的指数项疑漏负号，正号在给定区间无法归一化。以下按负号练习。</div>'
 page+='<div class="stem">'+fmt(q.stem)+'</div><textarea id="notes" aria-label="解题草稿" placeholder="写下思路或答案，草稿自动保存在本机…">'+esc(state.notes[q.id]||'')+'</textarea>'
 if(window.originals?.[q.id])page+='<details id="original"><summary>对照课堂原题（仅离线版）</summary><small>下方提示和解法针对上方改编题，原题数据可能不同。</small><div id="paper"></div></details>'
 page+='<details><summary>第一步提示</summary><p>'+fmt(q.hint)+'</p></details><details id="solution"><summary>展开解法与答案</summary><p>'+fmt(q.sol)+'</p></details><div class="buttons">'+act('mark:bad','加入错题本')+act('mark:good','已掌握，下一题 →','pri')+'</div><hr class="divider"><div class="row">'+(k?btn(href(group[k-1]),'← 上一题',''):'<span></span>')+btn('learn/'+q.n,'复习第 '+q.n+' 章','')+(k+1<group.length?btn(href(group[k+1]),'下一题 →',''):btn('home','返回首页',''))+'</div></section>'
 page+='<aside><div class="card"><div class="row"><h3>题号导航</h3><small>共 '+group.length+' 题</small></div><div class="sheet">'+group.map(o=>'<a title="'+o.type+' / '+pick(o)+'" class="'+(o===q?'active ':'')+(state.marks[o.id]||'')+'" href="#'+href(o)+'">'+(o===q?'• ':'')+label(o).replace('概念 ','')+'</a>').join('')+'</div><p class="dim">绿色已掌握　红色待重练</p></div><div class="card"><h3>原题索引</h3><p class="dim">网页题目为同题型改编。第 6、7 次的 4.28、4.29 共用进度。6.20 甲和乙分别来自第 10、11 次，题干不同。</p><p>'+btn('guide','查看范围与题型清单 →','')+'</p></div></aside></div>'
 }else page+='<div class="card empty"><h2>'+(errors&&!filter.length?'暂时没有错题':'当前筛选下没有题目')+'</h2><p>可以换个题型，或回到主线继续练习。</p>'+btn('practice/core','回到主线','pri')+'</div>'
 app.innerHTML=page
 function change(r1=r,resetType=false){
 let parts=[r1,$('#chapter').value,$('#week').value,resetType?'':$('#type').value,$('#status').value].join('.').replace(/\.+$/,'')
 go(route+'/'+parts)
 }
 for(const s of ['chapter','week','type','status'])$('#'+s).onchange=()=>{if(s==='chapter')$('#week').value='';if(s==='week')$('#chapter').value='';change(s==='week'&&!errors?'all':r,s==='week'||s==='chapter')}
 if(q){$('#notes').oninput=e=>{state.notes[q.id]=e.target.value;save()};if($('#original'))$('#original').ontoggle=e=>{if(e.target.isConnected&&e.target.open)e.target.querySelector('#paper').innerHTML='<img class="origin" alt="作业原题 '+label(q)+'" src="data:image/webp;base64,'+window.originals[q.id]+'">'}
 let sheet=$('.sheet');sheet.scrollTop=$('.sheet .active').offsetTop-sheet.offsetTop-100}
}
function guide(){
 app.innerHTML='<div class="title"><h1>考试范围与题型索引</h1><p>按课堂录音确定范围，按讲义核对定义与例题。下方的题型可直接进入练习。</p></div><div class="card"><h3>怎样过一遍</h3><p>① 按十章顺序读定义，遮住解法做例题，完成章末判断。② 在主线刷题区按题型逐题做，草稿随题保存。③ 回到错题本，能独立完成后再点已掌握。</p><p>老师口述考试为 1 月 6 日 8:00–10:00，教室请以正式通知为准。每章都有题，题型包括选择、填空、计算与证明。主线标签反映复习范围，不保证具体原题出现。</p><p class="dim">资料包括 12 月 25 日课堂录音及两份转写、第 1–33 次讲义（第 8–9 次含合订版）、16 次作业。第 11 次两个文件题文一致。讲义定位按对应 PDF 页序，作业按书面页码。仅本机离线版含原题图。</p></div>'+chapters.map(([name,desc,f,scope],i)=>{
 let n=i+1,qs=Q.filter(q=>q.n===n),all=[...new Set(Q.map(o=>o.type))]
 return '<div class="card"><div class="row"><h3>'+two(n)+'　'+name+tag(f)+'</h3>'+btn('learn/'+n,'去学习 →','')+'</div><p>'+scope+'</p><p class="dim">'+[...new Set(qs.map(q=>q.type))].map(t=>{let x=qs.filter(o=>o.type===t);return '<a class="item" href="#practice/all.'+n+'..'+(all.indexOf(t)+1)+'">'+t+'　'+(x.every(o=>o.rank!=='core')?tag(keyCounts[x[0].rank],'hot'):'')+'<small>'+x.map(label).join('　')+'</small></a>'}).join('')+'</p></div>'
 }).join('')
}
function go(h){if(location.hash==='#'+h)render();else location.hash=h}
function render(){
 const [r='home',a,b,c]=(location.hash.slice(1)||'home').split('/')
 let tabs=[['home','学习路线'],['learn','章节精读'],['practice','作业刷题'],['wrong','错题本'],['guide','考点索引']]
 $('#nav').innerHTML=tabs.map(([p,s])=>'<a class="'+(p===r?'active':'')+'" href="#'+(p==='learn'?learn(L[state.last]||L[0]):p)+'">'+s+'</a>').join('')
 document.title=(tabs.find(v=>v[0]===r)?.[1]||'学习路线')+' · 概率自习室'
 window.scrollTo(0,0)
 if(r==='learn')reading(chapters[+a-1]?+a:1,b)
 else if(r==='practice'||r==='wrong')practice(a||(r==='wrong'?'all':'core'),b,c,r==='wrong')
 else if(r==='guide')guide()
 else home()
}
document.addEventListener('click',e=>{
 let target=e.target.closest('[data-act]');if(!target)return
 let [a,v,w]=target.dataset.act.split(':')
 if(a==='done'){
 let l=L[+v];state.done[v]=!state.done[v];save();target.textContent=done(l)?'✓ 已掌握':'标记掌握';$('#l'+v+' .num').textContent=done(l)?'✓':l.n+'.'+(chL(l.n).indexOf(l)+1);updateCount(l.n);toast(done(l)?'已保存学习进度':'已移回待学')
 }else if(a==='expand'){let open=target.textContent==='展开全部';document.querySelectorAll('.lesson').forEach(d=>{d.open=open;d.querySelector('.example details').open=open});target.textContent=open?'全部收起':'展开全部'}
 else if(a==='judge'){state.tests[v]=+w;save();$('#quiz').innerHTML=test(+v)}
 else if(a==='mark'){
 let k=group.indexOf(current),next=group[k+1]
 state.marks[current.id]=v;save()
 if(v==='bad'){$('#mark').innerHTML=tag('待重练','bad');$('#groupCount').textContent='已掌握 '+group.filter(good).length+' / '+group.length+' 题';$('.sheet .active').className='active bad';toast('已加入错题本')}
 else{
 if(next)go(route+'/'+mode+'/'+next.id)
 else if(route==='wrong'||mode.split('.')[4])render()
 else{$('#mark').innerHTML=tag('已掌握');$('.sheet .active').className='active good';render()}
 toast(next?'已掌握，进入下一题':'已保存，这是本组最后一题')
 }
 }else if(a==='rank')go('practice/'+v)
 else if(a==='clear')go(route+'/all')
 else if(a==='shuffle'){let rest=group.filter(o=>o!==current);if(rest.length)go(route+'/'+mode+'/'+rest[Math.floor(Math.random()*rest.length)].id);else toast('当前没有其他可选题目')}
 else if(a==='close')$('#finder').close()
 else if(a==='backup'){
 const link=document.createElement('a');link.download='概率自习室进度.json';link.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,state})],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
 }else if(a==='restore')$('#file').click()
})
$('#file').onchange=async e=>{try{
 let raw=JSON.parse(await e.target.files[0].text()),s=raw.state;if(raw.version!==1||!s.done||!s.marks||!s.notes||!s.tests)throw Error()
 let clean=blank()
 for(let l of L)if(s.done[l.i]===true)clean.done[l.i]=true
 for(let q of Q){if(['bad','good'].includes(s.marks[q.id]))clean.marks[q.id]=s.marks[q.id];if(typeof s.notes[q.id]==='string')clean.notes[q.id]=s.notes[q.id]}
 for(let n=1;n<=10;n++)if([0,1].includes(s.tests[n]))clean.tests[n]=s.tests[n]
 if(Number.isInteger(s.last)&&L[s.last])clean.last=s.last
 if(by(s.prev))clean.prev=s.prev
 if(confirm('用导入的进度替换当前浏览器的学习记录与草稿？')){state=clean;save();render();toast('已导入')}
 }catch{toast('无法识别该进度文件')}finally{e.target.value=''}}
function search(){
 let s=$('#query').value.toLowerCase().trim(),isId=/^\d+\.\d+$/.test(s)
 let links=L.filter(l=>!isId&&[l.title,l.body,l.ex,l.ref].join(' ').toLowerCase().includes(s)).map(l=>[learn(l),'第 '+l.n+' 章　'+l.title,'第 '+l.ref])
 let qs=Q.filter(q=>isId?q.id.replace('b','')===s:[q.id,q.type,q.stem,pick(q)].join(' ').toLowerCase().includes(s)).map(q=>['practice/all/'+q.id,label(q)+'　'+q.type,pick(q)+' · '+rank(q)])
 $('#results').innerHTML=[...links,...qs].map(([p,t,d])=>'<a class="item" href="#'+p+'">'+esc(t)+'<small>'+esc(d)+'</small></a>').join('')||'<p>暂无匹配，试试作业题号或知识点名称。</p>'
}
$('#search').onclick=()=>{$('#query').value='';search();$('#finder').showModal();$('#query').focus()}
$('#query').oninput=search;$('#results').onclick=e=>{if(e.target.closest('a'))$('#finder').close()}
document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){e.preventDefault();$('#search').click()}if(e.key==='Enter'&&e.target===$('#query'))$('#results a')?.click()})
window.addEventListener('hashchange',render);render()
