(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
    });
  }

  const years = [2015,2016,2017,2018,2019,2020,2021,2022,2023,2024];
  const datasets = {
    coverage: { title:'Покриття імпорту експортом, разів', series:[{name:'Коефіцієнт покриття',color:'#26735b',values:[.75,.77,.80,.83,.89,.81,.81,.78,.76,.83]}], threshold:.85, thresholdLabel:'межа інтервалу 0,85' },
    trade: { title:'Експорт та імпорт, % ВВП', series:[{name:'Експорт',color:'#26735b',values:[48.738,50.664,55.146,60.375,62.408,57.771,65.444,72.785,67.397,61.679]},{name:'Імпорт',color:'#b66a32',values:[64.960,65.522,68.992,72.840,76.168,70.470,81.278,93.362,80.397,74.646]}] },
    life: { title:'Очікувана тривалість життя, років', series:[{name:'Жінки',color:'#26735b',values:[77.4,77.5,77.9,78.8,78.6,76.7,75.5,76.74,77.58,78.86]},{name:'Чоловіки',color:'#b66a32',values:[73.5,73.4,74.1,74.6,74.7,72.2,71.1,72.22,73.16,74.48]}] },
    infant: { title:'Смертність немовлят на 1 000 живонароджених', series:[{name:'Дівчата',color:'#26735b',values:[9.1,8.7,7.9,6.9,5.9,5,4.2,3.5,2.8,2.3]},{name:'Хлопці',color:'#b66a32',values:[10.5,10,9,7.8,6.6,5.6,4.7,3.9,3.2,2.6]}] },
    rd: { title:'Витрати на дослідження та розробки, % ВВП', series:[{name:'Витрати на дослідження',color:'#26735b',values:[.44412,.43585,.35439,.36367,.36783,.37264,.37252,.37372,.3699,.37363]}], threshold:.5, thresholdLabel:'нижня межа інтервалу 0,5' },
    inequality: { title:'Співвідношення доходів 10% найбагатших і 10% найбідніших', series:[{name:'Співвідношення',color:'#26735b',values:[30.33,22.42,17.67,13.37,13.05,14.59,13.39,13.94,11.45,14.31]}], threshold:7, thresholdLabel:'порогове значення 7' }
  };
  const canvas = document.getElementById('trend-chart');
  const selector = document.getElementById('metric-select');
  const legend = document.getElementById('chart-legend');
  const note = document.getElementById('chart-note');
  if (!canvas || !selector) return;

  function drawChart() {
    const chart = datasets[selector.value];
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width) return;
    const scale = window.devicePixelRatio || 1;
    canvas.width = Math.round(bounds.width * scale);
    canvas.height = Math.round(bounds.height * scale);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(scale,0,0,scale,0,0);
    const w = bounds.width, h = bounds.height;
    const pad = {left:52,right:14,top:18,bottom:20};
    const plotW = w-pad.left-pad.right, plotH = h-pad.top-pad.bottom;
    const all = chart.series.flatMap(s=>s.values).concat(chart.threshold === undefined ? [] : [chart.threshold]);
    let min = Math.min(...all), max = Math.max(...all);
    const range = max-min || 1;
    min -= range*.12; max += range*.12;
    const x = i => pad.left + i*plotW/(years.length-1);
    const y = v => pad.top + (max-v)*plotH/(max-min);
    ctx.clearRect(0,0,w,h);
    ctx.font = '11px Segoe UI, Arial, sans-serif';
    ctx.textAlign='right'; ctx.textBaseline='middle';
    for(let i=0;i<5;i++){
      const value=max-(max-min)*i/4, yy=pad.top+plotH*i/4;
      ctx.strokeStyle='#e7ece6';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pad.left,yy);ctx.lineTo(w-pad.right,yy);ctx.stroke();
      ctx.fillStyle='#87918a';ctx.fillText(value.toLocaleString('uk-UA',{maximumFractionDigits:2}),pad.left-9,yy);
    }
    if(chart.threshold!==undefined){
      ctx.setLineDash([6,5]);ctx.strokeStyle='#a95d21';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(pad.left,y(chart.threshold));ctx.lineTo(w-pad.right,y(chart.threshold));ctx.stroke();ctx.setLineDash([]);
    }
    chart.series.forEach(series=>{
      ctx.strokeStyle=series.color;ctx.lineWidth=2.7;ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();
      series.values.forEach((v,i)=>i?ctx.lineTo(x(i),y(v)):ctx.moveTo(x(i),y(v)));ctx.stroke();
      series.values.forEach((v,i)=>{ctx.fillStyle='white';ctx.strokeStyle=series.color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x(i),y(v),3.5,0,Math.PI*2);ctx.fill();ctx.stroke();});
    });
    legend.innerHTML=chart.series.map(s=>`<span class="legend-item"><i class="legend-swatch" style="background:${s.color}"></i>${s.name}</span>`).join('')+(chart.threshold===undefined?'':`<span class="legend-item"><i class="legend-swatch dashed"></i>${chart.thresholdLabel}</span>`);
    note.textContent=chart.title+'. Річні дані переписані з наданого файлу; шкала графіка автоматична.';
    canvas.setAttribute('aria-label',chart.title+' за роками 2015–2024');
  }
  selector.addEventListener('change',drawChart);
  window.addEventListener('resize',drawChart);
  drawChart();
})();
