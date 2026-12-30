'use strict';
const skin={gold:'#edbc76',light:'#fff1c7',dark:'#101624',panel:'#283949',stars:3,start:'领取名单',resume:'继续当班',select:'档案室',chapter:'暮钟城委托',next:'下一份名单',finale:'转正通知书',epilogue:['暮钟响起，收魂簿上最后一行字慢慢褪去。','“审核通过。你学会了带走谁，也学会了留下谁。”','猫爪下压着明晚的第一份名单。']};

const goods={
  peel:{label:'香蕉皮',description:'一片新剥开的果皮，表面潮湿。',color:'#ffe16a',move:true},
  spool:{label:'发条车',description:'带发条和方向旗的小车。',color:'#8fe2ff',move:true},
  fish:{label:'鱼盘',description:'碟中留着鱼干的味道。',color:'#ffda86',move:true},
  cat:{label:'黑猫',description:'它正竖起耳朵嗅空气。',color:mint},
  cart:{label:'南瓜车',description:'木框车上堆着成熟的南瓜。',color:'#ffa863'},
  record:{label:'留声机',description:'唱针和喇叭都保存完好。',color:'#eaa6ff',move:true},
  powder:{label:'冥火匣',description:'匣盖透出一圈银紫色的冥火。',color:'#ff957d',move:true},
  barrier:{label:'木路障',description:'表面有擦痕的木质挡板。',color:'#99e4eb',move:true},
  spring:{label:'弹板',description:'轴上的踏板可以翻面。',color:'#8ffbce',move:true},
  cord:{label:'绞盘',description:'缠线的轮轴连着钟架。',color:'#ffbf68'},
  bell:{label:'渡魂钟',description:'钟身的内壁刻着冥界纹章。',color:'#ffbf68'},
  seal:{label:'月蚀秤盘',description:'沉甸甸的铜秤盘。边缘的刻纹通往地上的银环。',color:'#9ad7c6'},
  pumpkin:{label:'滚瓜',description:'一只沉甸甸的普通南瓜。',color:'#ffaf58'}
};
const person=(name,role,route,pace=1.45,music=false)=>({name,role,route,pace,music});
const levels=[
  {name:'卢米的一天',par:1,story:'从晨光里的公寓到散场后的剧院，跟随卢米度过一天。',
    items:[['cat',-8,1],['fish',-6,4],['cart',-4,1]],
    people:[person('卢米','校对员',[[4,1],[7,1]],.76),person('贝拉','花匠',[[1,-4],[6,-3]]),person('米洛','邮差',[[-3,4],[5,4]],1.75),person('杰米','剧院朋友',[[1,3],[4,4]])],targets:1},
  {name:'最后一支舞',par:2,story:'舞者挡在钟表商前面。她能听见远处的音乐。',
    items:[['cat',-8,0],['cart',-4,0],['fish',-6,-3.5],['record',1,4]],
    people:[person('维克','钟表商',[[6,0],[8,0]],.62),person('妮娜','舞者',[[.5,0],[2,0]],1.2,true),person('奥利','糕点师',[[6,-3.6],[1,-3.6]])],targets:1},
  {name:'焰火散场',par:2,story:'两位客人分列街道两侧，侍者匆匆跑过。',
    items:[['peel',-7,3.7],['cart',-4.5,0],['powder',-1,-4],['barrier',4,4]],
    people:[person('列夫','船长',[[4,-1.5],[5,-1.5]],.55),person('莎莉','歌手',[[5,1.5],[4,1.5]],.55),person('安可','学徒',[[8,2.4],[8,-2.4]],1.2),person('尼尔','侍者',[[-9,0],[-6.1,0]])],targets:2},
  {name:'坠钟时刻',par:3,story:'裁缝即将穿过钟下。她还要赶下一趟送货。',
    items:[['spool',-8,2.2],['spring',1.5,2.2],['cord',1.5,-2.7],['bell',6,-2.7],['barrier',-4.6,4.3]],
    people:[person('西蒙','守钟人',[[8.7,-2.7],[5.2,-2.7]],.95),person('艾米','裁缝',[[6.05,3.8],[6.05,-5.3]],1.8),person('凯文','侍者',[[-3,-2.8],[-.5,-3.5]],1)],targets:1},
  {name:'夜市返场',par:3,story:'两位乐手相隔太远。谁听到音乐会停下脚步？',
    items:[['cat',-8,-1],['cart',-4.5,-1],['fish',-7,3],['powder',.1,3.7],['record',5,-1],['barrier',-1,-4],['peel',-4,4.3],['spool',-8,-4.4]],
    people:[person('罗伊','鼓手',[[3,-4.6],[7,-4.6]],1.6,true),person('朵拉','琴师',[[6,4.6],[3,4.6]],1.65,true),person('马克','巡夜人',[[8.3,-3],[8.3,3]]),person('苏菲','画家',[[2,3],[2,1.6]])],targets:2},
  {name:'最后一班车',par:4,story:'三个名字，暮钟响起前，舞者和报童都得平安。',
    items:[['cat',-8,1.6],['cart',-4.5,1.6],['fish',-6,4.7],['record',-1,-3.3],['powder',5,4.45],['powder',5,-3.7],['cord',2,-2.65],['bell',7,-2.65],['barrier',-4,-2.8],['spring',8,2],['peel',-3,4.6],['spool',-8,-.55]],
    people:[person('诺亚','庄家',[[1,.3],[2,.3]],.68),person('梅芙','贵妇',[[2,3.1],[1,3.1]],.73),person('杰克','管家',[[6.5,-2.6],[7.6,-2.6]],.72),person('伊芙','舞者',[[-1.2,1.6],[-.4,1.6]],1.5,true),person('阿奇','报童',[[5,1.5],[6,1.5]]),person('路易','花匠',[[-7,-4],[-7,-1]])],targets:3}
];
