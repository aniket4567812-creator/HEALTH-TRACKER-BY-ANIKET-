// ---------- JS (All old logic preserved + smooth animations) ----------
let scores = [];
const MAX_POINTS = 7;

const ctx = document.getElementById('healthChart').getContext('2d');

// Pre-create gradient
const gradient = ctx.createLinearGradient(0, 0, 600, 0);
gradient.addColorStop(0, '#ff4b1f');
gradient.addColorStop(1, '#1fddff');

let chart = new Chart(ctx, {
  type: 'line',
  data: { 
    labels: [], 
    datasets: [{
      data: scores, 
      borderColor: gradient, 
      borderWidth: 4, 
      tension: 0.3, 
      pointRadius:4, 
      pointBackgroundColor:'#fff', 
      fill:false
    }]
  },
  options: {
    responsive:true,
    maintainAspectRatio:false,
    animation: {
      duration: 800,      // Smooth transition
      easing: 'easeOutQuart'
    },
    scales:{
      x:{ grid:{display:false}, ticks:{color:'#fff'} },
      y:{ min:0, max:100, ticks:{color:'#fff'}, grid:{color:'rgba(255,255,255,0.1)'} }
    },
    plugins:{ 
      legend:{display:false} 
    }
  }
});

// Smooth number animation for Health Score
function animateScore(target) {
  const el = document.getElementById('scoreValue');
  let current = +el.innerText || 0;
  const step = () => {
    if(current < target){
      current += 1;
      el.innerText = current;
      requestAnimationFrame(step);
    } else if(current > target){
      current -= 1;
      el.innerText = current;
      requestAnimationFrame(step);
    } else {
      el.innerText = target;
    }
  }
  step();
}

function calculateHealth(){
  const w = +document.getElementById('weight').value;
  const hcm = +document.getElementById('height').value;
  const h = hcm/100;
  const sleep = +document.getElementById('sleep').value;
  const water = +document.getElementById('water').value;
  const steps = +document.getElementById('steps').value;
  const heart = +document.getElementById('heart').value;
  const spO2 = +document.getElementById('spO2').value;

  if(!w||!h){
    alert('Please enter valid weight and height.');
    return;
  }

  const bmi = +(w/(h*h)).toFixed(1);
  document.getElementById('bmiValue').innerText = bmi;

  let score = 100;
  if(bmi<18.5) score -= Math.min(20,Math.round((18.5-bmi)*2.5));
  else if(bmi>25) score -= Math.min(20,Math.round((bmi-25)*2.5));

  if(sleep<7) score -= Math.min(15,Math.round((7-sleep)*3));
  else if(sleep>9) score -= Math.min(8,Math.round((sleep-9)*2));

  if(water<7) score -= Math.min(12,Math.round((7-water)*2));
  if(steps<8000) score -= Math.min(18,Math.round((8000-steps)/1000*3.5));
  if(heart&&(heart<60||heart>100)) score -= 12;
  if(spO2&&spO2<95) score -= Math.min(20,(95-spO2)*2);

  score = Math.max(0,Math.min(100,Math.round(score)));
  
  animateScore(score);  // Smoothly animate score

  // Suggestions (motivational)
  let s = '';
  if(score>=85) s="Fantastic — you're doing great! Keep the momentum: maintain regular sleep, stay hydrated, and keep moving. Small consistency wins matter.";
  else if(score>=70) s="Good job! A few simple changes will push you higher — try to add a short daily walk, drink an extra glass of water, and stick to a steady sleep time.";
  else if(score>=50) s="You're on the right track — let’s boost it! Aim for 7–8 hours sleep, 7+ glasses water, and 8000 steps. You can do it — one healthy habit at a time.";
  else s="Heads up — let's turn things around! Start with sleep schedule, add short walks, hydrate more, and check SpO₂/heart if low. Small steps lead to big change — you got this!";

  const tips=[];
  if(sleep<7) tips.push("Try a consistent bedtime — 7–8 hours fuels your energy.");
  if(water<7) tips.push("Carry a water bottle — aim for 7+ glasses.");
  if(steps<8000) tips.push("Add two 20-min walks to reach your steps goal.");
  if(bmi<18.5) tips.push("Increase balanced calories + protein to reach a healthy BMI.");
  if(bmi>25) tips.push("Add cardio & strength, reduce sugary snacks for steady progress.");
  if(spO2&&spO2<95) tips.push("Low SpO₂ — consult a doctor if you feel breathless.");
  if(heart&&(heart<50||heart>110)) tips.push("Abnormal heart rate — consider a medical check-up.");

  let extra='';
  if(tips.length) extra="<br><br>Tips: <ul style='margin:6px 0 0 18px; color: #fff; font-weight:500;'><li style='margin-bottom:6px;'>"+tips.join("</li><li>")+"</li></ul>";
  document.getElementById('suggestions').innerHTML = s+extra;

  // Update chart
  scores.push(score);
  if(scores.length>MAX_POINTS) scores.shift();
  updateChart();
}

function updateChart(){
  chart.data.labels = scores.map((_,i)=> 'T-'+(scores.length-i-1));
  chart.data.datasets[0].data = scores;
  chart.update();
}

// Seed sample data
(function seedSample(){
  const sample=[78,80,75,82];
  scores=sample.slice();
  updateChart();
})();

