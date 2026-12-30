'use strict';
const skin={gold:'#edbc76',light:'#fff1c7',dark:'#101624',panel:'#283949',stars:3,start:'领取名单',resume:'继续当班',select:'档案室',chapter:'卢米的档案',next:'下一份名单',finale:'值班归档',epilogue:['值班结束。档案上只有卢米一个名字。']};

const goods={
  fish:{label:'鱼盘',description:'碟中留着鱼干的味道。',color:'#ffda86',move:true},
  cat:{label:'黑猫',description:'它正竖起耳朵嗅空气。',color:mint},
  cart:{label:'南瓜车',description:'木框车上堆着成熟的南瓜。',color:'#ffa863'},
  record:{label:'留声机',description:'唱针和喇叭都保存完好。',color:'#eaa6ff',move:true},
  barrier:{label:'木路障',description:'表面有擦痕的木质挡板。',color:'#99e4eb',move:true},
  pumpkin:{label:'滚瓜',description:'一只沉甸甸的普通南瓜。',color:'#ffaf58'}
};
const person=(name,role,route,pace=1.45,music=false)=>({name,role,route,pace,music});
const levels=[
  {name:'卢米的一天',par:1,story:'从晨光里的公寓到散场后的剧院，跟随卢米度过一天。',
    items:[['cat',-8,1],['fish',-6,4],['cart',-4,1]],
    people:[person('卢米','校对员',[[4,1],[7,1]],.76),person('贝拉','花匠',[[1,-4],[6,-3]]),person('米洛','邮差',[[-3,4],[5,4]],1.75),person('杰米','剧院朋友',[[1,3],[4,4]])],targets:1}
];
