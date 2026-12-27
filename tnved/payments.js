'use strict';
// Standard commercial release in Russia. Snapshot 27.12.2026. All money is in kopecks.
((api)=>{
  if (typeof module==='object' && module.exports) module.exports=api;
  else window.ImportPayments=api;
})((()=>{
  // RF decree 1637, points 1 and 4 and appendix 1. Upper bounds inclusive, in RUB.
  const bands=[[200000,1231],[450000,2462],[1200000,4924],[2700000,13541],
    [4200000,18465],[5500000,21344],[10000000,49240]];
  const radioCodes='844331 844332 8471 847330 847350 8517130000 8517140000 851761000 851762000 851769 851771 851810 851822000 851840 8518500000 851920 8519300000 851981 851989 852110 852190000 852351 852560000 852610000 852691 852692000 852712 852713 8527190000 852721 852729000 852791 852792 8527990000 852842 852849 852859 852869 852871 852872 8528730000 853110 853620 8544700000 9006300000 9006400000 900653 900659000 900669000 9007100000 9007200000 9008500000 9010500000 9010600000 901210 9014100000 901420 9014800000 901510 901520 901540 901580 901600 901710 901720 902410 902480 902511 902519 902580 902610 902620 902680 902710 9027200000 9027300000 9027500000 902790 9028100000 9028200000 902830 902910000 902920 9030100000 903020 9030310000 903033 903039000 9030400000 903089 9031200000 9031410000 903149 903180 903210 9032200000 9032810000 9032890000 9101910000 9102120000 9102190000 9102910000 910400000 9106100000 9106900000 950450000'.split(' ');
  const radio=code=>radioCodes.some(prefix=>code.startsWith(prefix));
  const feeFor=(value,special)=>{
    if(value<=0n)return null;
    const match=bands.find(([top])=>value<=BigInt(top)*100n);
    return special||!match?7386000n:BigInt(match[1])*100n;
  };
  // EUR 87.5963 RUB, Central Bank of Russia 26-27.12.2026. Screening only, not a ruling.
  const smallLimit=1751926n;
  const cents=s=>{
    const raw=String(s).trim().replace(/[\u00a0\u202f]/g,' ');
    if(!/^(?:\d{1,12}|\d{1,3}(?: \d{3}){1,3})(?:[.,]\d{1,2})?$/.test(raw))return null;
    const [whole,frac='']=raw.replace(/ /g,'').split(/[,.]/);
    return BigInt(whole)*100n+BigInt(frac.padEnd(2,'0'));
  };
  const divide=(n,d)=>(n+d/2n)/d;
  const percent=(n,bps)=>divide(n*BigInt(bps),10000n);
  const sum=(items,key)=>items.reduce((total,r)=>total+r[key],0n);
  // A prompt for higher-risk families, never a determination of excise status.
  const exciseCheck=code=>/^(?:2009|2106|220|24|27|2901|2902|330[3-7]|3403|3811|3824|7206|8703|8711|85434)/.test(code);
  function item({code,value,rate,vat,excise,amount}){
    if(!/^\d{10}$/.test(code)||value==null||value<=0n)return null;
    const duty=Number.isFinite(rate)&&rate>=0?percent(value,Math.round(rate*100)):null;
    const tax=excise==='no'?0n:excise==='yes'?cents(amount):null;
    const base=duty==null||tax==null?null:value+duty+tax;
    const nds=base==null?null:vat==='free'?0n:['10','22'].includes(vat)?percent(base,Number(vat)*100):null;
    return {code,value,duty,tax,base,nds,vat,radio:radio(code)};
  }
  function declaration(rows,mode='normal'){
    if(!rows.length||rows.some(r=>!r))return null;
    const value=sum(rows,'value'), r=rows.find(row=>row.radio);
    const small=value<=smallLimit;
    const needsReview=rows.some(row=>row.code.startsWith('854470000'));
    const fee=small||needsReview||mode!=='normal'?null:feeFor(value,!!r);
    const totalOf=k=>rows.some(row=>row[k]===null)?null:sum(rows,k);
    const duty=totalOf('duty'),tax=totalOf('tax'),nds=totalOf('nds');
    const total=fee==null||duty==null||tax==null||nds==null?null:fee+duty+tax+nds;
    return {value,fee,duty,tax,nds,total,small,needsReview,radioCode:r?.code||null};
  }
  return {cents,divide,exciseCheck,item,declaration,feeFor,radio,smallLimit};
})());
