const Memoria = {
    MEMOJI: ['❤️','😘','🌹','💍','🦋','⭐','🍓','🎀'], memCards: [], memFlipped: [], memMatched: 0, memMoves: 0, memLock: false, memTimer: null, memSec: 0,
    init: function() {
        const pairs = [...this.MEMOJI, ...this.MEMOJI];
        for(let i = pairs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pairs[i], pairs[j]] = [pairs[j], pairs[i]]; }
        this.memCards = pairs; this.memFlipped = []; this.memMatched = 0; this.memMoves = 0; this.memLock = false; this.memSec = 0;
        clearInterval(this.memTimer); this.memTimer = null;
        document.getElementById('mem-moves').innerText = '0'; document.getElementById('mem-pairs').innerText = '0'; document.getElementById('mem-time').innerText = '0s'; document.getElementById('mem-st').innerText = 'Encontre todos os pares! 🃏';
        const grid = document.getElementById('mem-grid'); grid.innerHTML = '';
        pairs.forEach((e, i) => {
            const card = document.createElement('div'); card.className = 'mcard'; card.innerHTML = `<div class="mf">✨</div><div class="mb2">${e}</div>`;
            card.onclick = () => this.flip(i, card); grid.appendChild(card);
        });
    },
    flip: function(i, card) {
        if(this.memLock || card.classList.contains('flip') || card.classList.contains('matched')) return;
        if(!this.memTimer) { this.memTimer = setInterval(() => { this.memSec++; document.getElementById('mem-time').innerText = this.memSec + 's'; }, 1000); }
        card.classList.add('flip'); this.memFlipped.push({i, card});
        if(this.memFlipped.length === 2) {
            this.memLock = true; this.memMoves++; document.getElementById('mem-moves').innerText = this.memMoves;
            const [a, b] = this.memFlipped;
            if(this.memCards[a.i] === this.memCards[b.i]) {
                a.card.classList.add('matched'); b.card.classList.add('matched');
                this.memMatched++; document.getElementById('mem-pairs').innerText = this.memMatched;
                this.memFlipped = []; this.memLock = false;
                if(this.memMatched === this.MEMOJI.length) {
                    clearInterval(this.memTimer); this.memTimer = null;
                    document.getElementById('mem-st').innerText = `🎉 Concluído em ${this.memMoves} tentativas e ${this.memSec}s!`;
                    State.stats.mem++; Extras.addHist('mem', 'win'); UI.confetti();
                }
            } else { setTimeout(() => { a.card.classList.remove('flip'); b.card.classList.remove('flip'); this.memFlipped = []; this.memLock = false; }, 900); }
        }
    }
};