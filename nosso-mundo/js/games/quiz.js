const Quiz = {
    QS: [
        {q:'Qual é a cor favorita do amor?', a:['Azul','Rosa','Verde','Amarelo'], c:1}, {q:'Qual é o animal preferido?', a:['Gato','Cachorro','Tartaruga','Coelho'], c:2}, {q:'Onde gostariam de viajar juntos?', a:['Paris','Nova York','Maldivas','Tóquio'], c:2}, {q:'Qual é a comida favorita?', a:['Pizza','Sushi','Hambúrguer','Lasanha'], c:0}, {q:'Qual filme assistiram juntos?', a:['Divertidamente','Up','Titanic','A Bela e a Fera'], c:3}, {q:'Como se chamam carinhosamente?', a:['Meu bem','Amor','Princesa e Tartaruga','Meu anjo'], c:2}, {q:'Qual é a música do casal?', a:['Ed Sheeran','Luan Santana','Jorge & Mateus','Bruno Mars'], c:3}, {q:'Qual foi o primeiro presente?', a:['Flor','Chocolate','Pelúcia','Carta'], c:2}
    ],
    qzIdx: 0, qzScore: {p:0, t:0}, qzAnswered: false,
    init: function() {
        this.qzIdx = 0; this.qzScore = {p:0, t:0}; this.qzAnswered = false;
        document.getElementById('qzsp').innerText = '0'; document.getElementById('qzst').innerText = '0'; document.getElementById('qzpb').style.width = '0%';
        document.getElementById('qzopts').style.display = 'grid'; this.renderQ();
    },
    renderQ: function() {
        if(this.qzIdx >= this.QS.length) { this.showResult(); return; }
        const q = this.QS[this.qzIdx]; this.qzAnswered = false;
        document.getElementById('qzq').innerText = (this.qzIdx + 1) + '/' + this.QS.length + ' — ' + q.q; document.getElementById('qzpb').style.width = ((this.qzIdx / this.QS.length) * 100) + '%';
        const opts = document.querySelectorAll('.qzopt'); opts.forEach((b, i) => { b.innerText = q.a[i]; b.className = 'qzopt'; });
    },
    ans: function(i) {
        if(this.qzAnswered) return; this.qzAnswered = true; const q = this.QS[this.qzIdx]; const opts = document.querySelectorAll('.qzopt');
        opts.forEach((b, j) => { b.classList.add('disabled'); if(j === q.c) b.classList.add('correct'); else if(j === i && i !== q.c) b.classList.add('wrong'); });
        if(i === q.c) { this.qzScore[State.role === 'P' ? 'p' : 't']++; document.getElementById(State.role === 'P' ? 'qzsp' : 'qzst').innerText = this.qzScore[State.role === 'P' ? 'p' : 't']; State.stats.quiz++; }
        setTimeout(() => { this.qzIdx++; this.renderQ(); }, 1200);
    },
    showResult: function() {
        const me = this.qzScore[State.role === 'P' ? 'p' : 't'];
        document.getElementById('qzq').innerHTML = `<div class="qz-result"><div class="qzri">${me >= 5 ? '🏆' : me >= 3 ? '😊' : '😅'}</div><div class="qzrt">${me >= 5 ? 'Você se conhece muito bem!' : me >= 3 ? 'Razoável! Pode melhorar!' : 'Precisa conhecer mais o amor!'}</div><div class="qzrs">Você acertou ${me} de ${this.QS.length} questões</div></div>`;
        document.getElementById('qzopts').style.display = 'none'; if(me >= 5) UI.confetti();
    }
};