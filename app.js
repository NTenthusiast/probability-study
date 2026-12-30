const $=s=>document.querySelector(s),app=$('#app'),storeKey='probability-study-2026-v1'
const chapters=[
['随机事件与概率','事件运算 · 古典与几何概型 · 容斥','计算小题','随机事件部分按小题复习。古典概型仍会使用排列组合。第 4 讲十二重计数不考，复杂分拆放在低优先级区。'],
['条件概率与独立性','全概率 · 贝叶斯 · 独立性 · 两个案例','明确有大题','能口述、能列式、能算后验。第 7 讲的两个案例是大矩阵乘法和隐私调查。主观概率、完全图着色不考。'],
['离散型随机变量','分布列 · 数字特征 · 四种常见分布','常见分布必考','常见离散分布必考。分布列归一化求常数、产品抽检、编号估计与集卡都在复习范围。繁琐的期望理论证明、稀有事件和自助采样案例不考。'],
['连续型随机变量','密度 · 正态与指数 · 一维变换','密度必考','密度规范性、分布函数、指数和正态是重点。一维函数变换可能考，二维和差更重要。'],
['多维随机向量','边缘与条件 · 独立性 · 和差分布','和差必考','联合、边缘、独立可以放进同一道题。一般条件密度要会算。乘积、商的分布及正态条件分布公式不考。'],
['多维随机向量的数字特征','协方差 · 相关系数 · 条件期望 · 正态向量','相关必考','相关系数可能出现在综合题里。多维正态的定义和性质要会，二维密度的完整背诵要求较低。'],
['集中不等式','概率界 · 大数定律 · 中心极限定理','概念与证明','掌握基础前三条和有界变量证明。Hölder 降低优先级。定理 7.7、7.8 的伯努利专门推导和 7.3 应用案例不考。两类极限定理按概念复习。'],
['数理统计的基本概念','统计量 · 三大分布 · 五大抽样定理','抽样定理必考','重点是认出分布、写对自由度和上侧分位点。Beta、Gamma 及相关特殊分布专题不列入主线。'],
['参数估计','矩估计 · 极大似然 · 评价标准 · 区间估计','点估计重点','点估计练计算，区间估计掌握概念与枢轴变量法。第 29、30 讲的 EM 算法和贝叶斯估计不考，第二章贝叶斯公式仍要会。'],
['假设检验','检验思想 · 两类错误 · 两种方法','只考概念','选择、填空为主，不出大题。第 33 讲复杂检验不作计算要求。本章没有指定作业，另配 3 道补充概念题。']]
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
 app.innerHTML='<section class="hero">'+bell(0,1,1.5,true)+'<div class="eyebrow">期末复习　 /　全 10 章</div><h1>概率论与数理统计</h1><p>按讲义过考点，按题型练习 16 次作业。</p><div class="buttons">'+btn('learn/all','全部考点　→','pri')+btn('symbols','分布与符号','light')+btn(state.prev?'practice/'+(state.prevMode||'all')+'/'+state.prev:'practice',state.prev?'继续刷题':'按题型刷题','light')+'</div></section><div class="layout"><section><div class="row section"><h2>讲义目录</h2><small>33 次课　·　'+L.length+' 节考点　·　16 次作业</small></div><div class="chapters">'+chapters.map(([name,desc,focus],i)=>{
 let n=i+1,ls=chL(n),d=ls.filter(done).length
 return '<a class="chapter" href="#'+learn(ls.find(x=>!done(x))||ls[0])+'"><span class="idx">'+(d===ls.length?'✓':two(n))+'</span><div><b>'+name+'</b>'+tag(focus,[2,5,6,8].includes(n)?'hot':'')+'<small>'+desc+'</small></div><div class="meta">'+d+' / '+ls.length+' 节</div><i>›</i></a>'
 }).join('')+'</div></section><aside><div class="card"><div class="row"><h3>我的进度</h3><small>本机保存</small></div><div class="ring" style="--p:'+Math.round(count/L.length*100)+'%"><b>'+Math.round(count/L.length*100)+'%</b></div><div class="row"><span>考点已读</span><b>'+count+' / '+L.length+'</b></div>'+meter(count,L.length)+'<div class="row"><span>主线练习已通过</span><b>'+g+' / '+core.length+'</b></div>'+meter(g,core.length)+'<div class="row"><a href="#wrong">错题重练　→</a><b>'+b+' 题</b></div></div><div class="card asideNote"><h3>老师划的范围</h3><p>十章都有题。选择、填空、计算和证明都会出现。老师估计六成以上可能来自课本例题与作业，包括换数字或条件的题。</p><p class="dim">每章至少有一道选择或填空。章节标签提示侧重，不代表每个小节都必考。</p><p><a href="#guide">查看逐章范围与资料来源 →</a></p></div><div class="card"><h3>分布速查</h3><p>从 0-1 分布到抽样分布，按课件查记号、参数、取值与公式。</p><p>'+btn('symbols','查看全部 '+Dist.length+' 条 →','')+'</p></div></aside></div>'
}
function display(s){
 return '<div class="formula">'+s.split('。').filter(Boolean).map(t=>'<div class="equation">'+katex.renderToString(t.slice(1,-1),{displayMode:true,throwOnError:true,strict:'ignore',trust:false})+'</div>').join('')+'</div>'
}
function distribution(d,id,solo=false){
 const [i,name,sig,meaning,f,prop]=d
 return '<section class="distribution" id="d'+id+'"><div class="dTitle"><strong>'+esc(name)+'</strong>'+fmt(sig)+'</div><p>'+fmt(meaning)+'</p>'+display(f)+'<p>'+fmt(prop)+'</p>'+(solo?btn(learn(L[i]),'讲义 '+Sections[i].no+'　'+Sections[i].ref+' →','source'):'')+'</section>'
}
function symbols(id){
 const basic=[
 ['事件与条件','$\\Omega$ 为样本空间，$\\omega$ 为样本点。$AB$ 表示交，$\\bar A$ 表示对立事件，$P(A\\mid B)$ 是给定 $B$ 时 $A$ 的条件概率。'],
 ['分布与密度','$p_k=P(X=x_k)$ 为单点概率。$F(x)=P(X\\leqslant x)$ 为分布函数。连续型变量的密度 $f(x)$ 对区间积分才得到概率。$\\Phi$ 专指标准正态分布函数。'],
 ['数字特征','$\\mathrm{E}[X]$ 是期望，$\\operatorname{Var}(X)$ 是方差，$\\operatorname{Cov}(X,Y)$ 是协方差，$\\operatorname{Corr}(X,Y)$ 是相关系数。$\\mathrm{E}[X\\mid Y]$ 为条件期望。'],
 ['样本与估计','$\\bar X$ 为样本均值。$S_0^2$ 用分母 $n$，修正方差 $S^2$ 用 $n-1$。$X_{\\langle k\\rangle}$ 是第 $k$ 小的样本值。$\\hat\\theta$ 表示对参数 $\\theta$ 的估计。'],
 ['上侧分位数','$\\mu_\\alpha,\\chi^2_\\alpha(n),t_\\alpha(n),F_\\alpha(m,n)$ 右侧都留出概率 $\\alpha$。例如 $T\\sim t(8)$ 时 $P(T>t_{0.05}(8))=0.05$。'],
 ]
 app.innerHTML='<div class="reader">'+side(0)+'<section><div class="title"><div class="eyebrow">讲义记号　/　分布与数字特征</div><h1>分布与符号</h1><p>'+fmt('读作“服从”的 $\\sim$ 左边是随机变量，右边是分布名称及参数。例如 $X\\sim B(10,0.3)$ 表示做 10 次独立试验，每次成功概率为 0.3，$X$ 记录成功次数。')+'</p></div><div class="jump">'+Dist.map((d,i)=>btn('symbols/'+i,d[1],'chip')).join('')+'</div><div class="card glossary">'+basic.map(([s,v])=>'<div><b>'+s+'</b><p>'+fmt(v)+'</p></div>').join('')+'</div>'+Dist.map((d,i)=>distribution(d,i,true)).join('')+btn('learn/all','全部考点 →','pri')+'</section></div>'
 if(id!==undefined&&Dist[+id])$('#d'+Number(id)).scrollIntoView()
}
function side(n){
 return '<aside class="side"><div class="eyebrow">讲义目录</div>'+[['learn/all','全部考点'],['symbols','分布与符号']].map(([p,s],i)=>btn(p,s,n===(i?0:-1)?'active':'')).join('')+chapters.map(([s],i)=>btn('learn/'+(i+1),two(i+1)+'　'+s,n===i+1?'active':'')).join('')+'</aside>'
}
function lesson(t,all){
 const s=Sections[t.i],ds=Dist.map((d,i)=>d[0]===t.i?distribution(d,i):'').join('')
 const links=s.links.map(id=>btn('practice/ch'+t.n+'/'+id,label(by(id))+'　'+by(id).type,'chip')).join('')
 return '<details class="lesson" id="l'+t.i+'" open><summary><span class="num">'+s.no+'</span><span>'+t.title+'</span></summary><div class="body"><div class="sources"><span>第 '+t.ref+'</span><b>'+s.ref+'</b>'+(window.lecturePages?act('page:'+t.i+':0','讲义原页 ↗','source'):'')+'</div>'+ds+(t.body?'<p>'+fmt(t.body)+'</p>':'')+'<p>'+fmt(s.detail)+'</p>'+display(t.formula)+'<div class="example"><p><b>例题</b>'+fmt(t.ex)+'</p><p><b>解</b>'+fmt(t.sol)+'</p></div>'+(links?'<div class="related"><small>'+(t.n===10?'补充概念题':([9,16].includes(t.i)?'相关方法练习':'对应作业'))+'</small>'+links+'</div>':'')+'<div class="buttons">'+act('done:'+t.i,done(t)?'✓ 已读':'标记已读','pri')+btn('symbols','分布与符号','')+(L[t.i+1]?btn(all?'learn/all/'+(t.i+1):learn(L[t.i+1]),'下一节 →',''):'')+'</div></div></details>'
}
const recording=['转写一 89–147 行','转写一 59–65、149–187 行','录音甲 20:12–21:03、23:50–24:16','录音甲 26:52–27:18、27:53–28:07','转写一 308–350 行 · 录音甲 31:41–32:30','转写一 352–394 行 · 录音甲 38:48–39:54','录音甲 39:55–43:00','转写一 417–460 行 · 录音甲 46:07–46:24、48:00 前后','录音甲 48:16–49:23 · 录音乙 00:00–00:51','录音乙 00:51–01:36 · 录音丙 00:08–00:54']
function reading(n,focus){
 const all=n===-1,ns=all?chapters.map((_,i)=>i+1):[n],ls=all?L:chL(n),l=ls.find(t=>String(t.i)===focus)||ls[0]
 state.last=l.i;save()
 const catalogue=all?'<div class="title"><div class="eyebrow">全 10 章　/　按讲义顺序</div><h1>期末考点全览</h1><p>章首标明录音中的考试要求，节号与页码对应讲义。每节列出定义、条件、公式、例题和相关作业。</p></div><div class="jump">'+chapters.map(([name],i)=>btn('learn/all/'+chL(i+1)[0].i,two(i+1)+' '+name,'chip')).join('')+'</div>':''
 app.innerHTML='<div class="reader">'+side(n)+'<section>'+catalogue+'<div class="row"><span id="learncount"></span>'+btn('symbols','分布与符号 →','')+'</div>'+ns.map(j=>'<div class="title ctitle" id="c'+j+'"><div class="eyebrow">第 '+two(j)+' 章　/　'+chL(j).length+' 节</div><h1>'+chName(j)+'</h1><p>'+tag('录音划重点','hot')+' '+chapters[j-1][3]+'</p><small>范围依据　'+recording[j-1]+'</small></div>'+chL(j).map(t=>lesson(t,all)).join('')+(!all&&[2,4,5,7].includes(j)?'<div class="card lab" id="lab"></div>':'')+'<div class="row chend">'+btn('practice/ch'+j,'练习本章 '+core.filter(q=>q.n===j).length+' 题','pri')+(j<10?btn(all?'learn/all/'+chL(j+1)[0].i:'learn/'+(j+1),'下一章 →'):btn('practice','进入作业刷题 →'))+'</div>').join('')+'</section></div>'
 updateCount(n)
 if($('#lab'))lab(n)
 if(focus!==undefined&&String(l.i)===focus){let first=l===chL(l.n)[0];document.getElementById(first?'c'+l.n:'l'+l.i).scrollIntoView()}
 if(innerWidth<=760) $('.side').scrollLeft=$('.side .active').offsetLeft-40
}
function updateCount(n){const ls=n===-1?L:chL(n);$('#learncount').textContent='已读 '+ls.filter(done).length+' / '+ls.length+' 节'}
function originalPage(i,k){
 const s=Sections[i],p=s.pp[k]
 if(!p||!window.lecturePages)return
 let d=$('#lecture')
 if(!d){d=document.createElement('dialog');d.id='lecture';document.body.append(d)}
 d.innerHTML='<div class="row">'+(k?act('page:'+i+':'+(k-1),'‹ 上一页',''):'<span></span>')+'<select aria-label="选择讲义页">'+s.pp.map(([page,j,b],v)=>'<option value="'+v+'" '+(k===v?'selected':'')+'>第 '+j+' 讲 · PDF '+b+' · 第 '+page+' 页</option>').join('')+'</select>'+(k<s.pp.length-1?act('page:'+i+':'+(k+1),'下一页 ›',''):'<span></span>')+act('endpage','关闭','')+'</div><div class="sheetview"><img alt="讲义第 '+p[0]+' 页" src="data:image/webp;base64,'+window.lecturePages[p[1]+'-'+p[2]]+'"></div>'
 d.querySelector('select').onchange=e=>originalPage(i,+e.target.value)
 d.querySelector('img').onclick=e=>e.target.classList.toggle('zoom')
 if(!d.open)d.showModal()
}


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
function pick(q){return q.refs.length?q.refs.map(([w,p])=>'作业 '+w+' · 第 '+p+' 页').join(' / '):'补充概念题 · 无指定作业'}
function rank(q){return q.rank==='core'?(q.n===10?'补充概念题':'作业改编'):keyCounts[q.rank]}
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
 let page='<div class="title"><h1>'+(errors?'错题重练':'作业刷题')+'</h1><p>'+(errors?'标记为「已掌握」后移出错题本。':'16 次作业，152 个题次，150 道不同原题。主线按考查范围选题，另有 3 道假设检验补充题。')+'</p></div>'
 if(!errors)page+='<div class="tabs">'+[['core','主线练习'],['all','全部题目'],['extra','低优先级'],['skip','非主线专题']].map(([a,s])=>act('rank:'+a,s+' '+(a==='all'?Q.length:Q.filter(o=>o.rank===a).length),r===a?'active':'')).join('')+'</div>'
 page+='<div class="filters">'+opts('chapter',[['','全部章节'],...chapters.map((a,i)=>[i+1,(i+1)+' · '+a[0]])],c)+opts('week',[['','全部作业'],...Array.from({length:16},(_,i)=>[i+1,'第 '+(i+1)+' 次作业'])],w)+opts('type',[['','全部题型'],...types.map(a=>[allTypes.indexOf(a)+1,a])],t)+opts('status',[['','全部进度'],[1,'尚未掌握']],u)+'</div>'
 page+='<div class="row"><small id="groupCount">已掌握 '+group.filter(good).length+' / '+group.length+' 题</small><div class="buttons">'+act('shuffle','随机一题','')+act('clear','清除筛选','')+'</div></div>'
 if(q){
 if(!errors){state.prev=q.id;state.prevMode=scope;save()}
 let status=good(q)?tag('已掌握'):wrong(q)?tag('待重练','bad'):''
 page+='<div class="layout qa"><section class="problem"><div class="row"><small>'+pick(q)+'　·　'+label(q)+'</small><small>'+(k+1)+' / '+group.length+'</small></div><h2>'+q.type+tag(rank(q),q.rank==='core'?'':'hot')+'<span id="mark">'+status+'</span></h2>'
 if(q.id==='9.23')page+='<div class="info">原作业密度的指数项疑漏负号，正号在给定区间无法归一化。以下按负号练习。</div>'
 page+='<div class="related">'+Sections.flatMap((t,i)=>t.links.includes(q.id)?[btn(learn(L[i]),t.no+' '+L[i].title,'chip')]:[]).join('')+btn('symbols','分布与符号','chip')+'</div><div class="stem">'+fmt(q.stem)+'</div><textarea id="notes" aria-label="解题草稿" placeholder="写下思路或答案，草稿自动保存在本机…">'+esc(state.notes[q.id]||'')+'</textarea>'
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
 app.innerHTML='<div class="title"><h1>考试范围与题型索引</h1><p>按课堂录音确定范围，按讲义核对定义与例题。下方的题型可直接进入练习。</p></div><div class="card"><h3>录音中的考试要求</h3><p>'+btn('learn/all','全部考点 →','')+'　'+btn('symbols','分布与符号 →','')+'</p><p>老师口述考试为 1 月 6 日 8:00–10:00，教室请以正式通知为准。每章都有题，题型包括选择、填空、计算与证明。主线标签反映复习范围，不保证具体原题出现。</p><p class="dim">资料包括 12 月 25 日课堂录音及两份转写、第 1–33 次讲义（第 8–9 次含合订版）、16 次作业。第 11 次两个文件题文一致。页码按讲义和作业的书面页码标注。离线版可对照讲义原页和作业原题，网页例题与练习为自编或改编。</p></div>'+chapters.map(([name,desc,f,scope],i)=>{
 let n=i+1,qs=Q.filter(q=>q.n===n),all=[...new Set(Q.map(o=>o.type))]
 return '<div class="card"><div class="row"><h3>'+two(n)+'　'+name+tag(f)+'</h3>'+btn('learn/'+n,'本章考点 →','')+'</div><p>'+scope+'</p><p class="dim">'+[...new Set(qs.map(q=>q.type))].map(t=>{let x=qs.filter(o=>o.type===t);return '<a class="item" href="#practice/all.'+n+'..'+(all.indexOf(t)+1)+'">'+t+'　'+(x.every(o=>o.rank!=='core')?tag(keyCounts[x[0].rank],'hot'):'')+'<small>'+x.map(label).join('　')+'</small></a>'}).join('')+'</p></div>'
 }).join('')
}
function go(h){if(location.hash==='#'+h)render();else location.hash=h}
function render(){
 const [r='home',a,b,c]=(location.hash.slice(1)||'home').split('/')
 let tabs=[['home','首页'],['learn','全部考点'],['symbols','分布符号'],['practice','作业刷题'],['wrong','错题本'],['guide','题型索引']]
 $('#nav').innerHTML=tabs.map(([p,s])=>'<a class="'+(p===r?'active':'')+'" href="#'+(p==='learn'?'learn/all':p)+'">'+s+'</a>').join('')
 document.title=(tabs.find(v=>v[0]===r)?.[1]||'学习路线')+' · 概率自习室'
 window.scrollTo(0,0)
 if($('#lecture')?.open)$('#lecture').close()
 if(r==='learn')reading(a==='all'?-1:chapters[+a-1]?+a:1,b)
 else if(r==='symbols')symbols(a)
 else if(r==='practice'||r==='wrong')practice(a||(r==='wrong'?'all':'core'),b,c,r==='wrong')
 else if(r==='guide')guide()
 else home()
}
document.addEventListener('click',e=>{
 let target=e.target.closest('[data-act]');if(!target)return
 let [a,v,w]=target.dataset.act.split(':')
 if(a==='page')originalPage(+v,+w)
 else if(a==='endpage')$('#lecture').close()
 else if(a==='done'){
 let l=L[+v];state.last=l.i;state.done[v]=!state.done[v];save();target.textContent=done(l)?'✓ 已读':'标记已读';updateCount(location.hash.startsWith('#learn/all')?-1:l.n);toast('已保存阅读进度')
 }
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
 let links=L.filter(l=>(isId?Sections[l.i].no===s:[l.title,l.body,l.ex,l.ref,l.formula,Sections[l.i].detail,Sections[l.i].ref,Sections[l.i].no].join(' ').toLowerCase().includes(s))).map(l=>[learn(l),Sections[l.i].no+'　'+l.title,'第 '+l.ref])
 let qs=Q.filter(q=>isId?q.id.replace('b','')===s:[q.id,q.type,q.stem,pick(q)].join(' ').toLowerCase().includes(s)).map(q=>['practice/all/'+q.id,label(q)+'　'+q.type,pick(q)+' · '+rank(q)])
 let ds=Dist.flatMap((d,i)=>!isId&&[d[1],d[2],d[3],katex.renderToString(d[2].slice(1,-1),{output:'html'}).replace(/<[^>]+>/g,'')].join(' ').toLowerCase().includes(s)?[['symbols/'+i,d[1],'分布与符号 · '+Sections[d[0]].ref]]:[])
 $('#results').innerHTML=[...ds,...links,...qs].map(([p,t,d])=>'<a class="item" href="#'+p+'">'+esc(t)+'<small>'+esc(d)+'</small></a>').join('')||'<p>暂无匹配，试试作业题号或知识点名称。</p>'
}
$('#search').onclick=()=>{$('#query').value='';search();$('#finder').showModal();$('#query').focus()}
$('#query').oninput=search;$('#results').onclick=e=>{if(e.target.closest('a'))$('#finder').close()}
document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){e.preventDefault();$('#search').click()}if(e.key==='Enter'&&e.target===$('#query'))$('#results a')?.click()})
window.addEventListener('hashchange',render);render()
