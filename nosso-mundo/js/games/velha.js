const Velha = {
    WL: [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]],
    vB: Array(9).fill(null), vT: 'P', vOver: false, vScore: {P: 0, T: 0},
    vp: function(i) {
        if(!State.isConn) { UI.toast('Conecte ao amor 💔'); return; }
        if(this.vOver || this.vB[i] !== null) return;
        if(this.vT !== State.role) { UI.toast('Não é sua vez ⏳'); return; }
        this.applyV(i, State.sym, true);
    },
    remoteVPlay: function(i, s) { this.applyV(i, s, false); },
    applyV: function(i, s, send2) {
        if(this.vB[i] !== null || this.vOver) return;
        this.vB[i] = s; const cells = document.querySelectorAll('.vc'); cells[i].innerText = s; cells[i].classList.add('tk');
        if(send2) State.send({t:'v-play', i: i, s: s});
        const win = this.chkV();
        if(win) {
            this.vOver = true; win.forEach(ci => cells[ci].classList.add('wc'));
            const wn = s === '👑' ? 'P' : 'T'; this.vScore[wn]++;
            document.getElementById('vs-p').innerText = this.vScore.P; document.getElementById('vs-t').innerText = this.vScore.T;
            const me = s === State.sym;
            document.getElementById('vst').innerText = me ? '🎉 Você ganhou!' : '😅 ' + s + ' ganhou!';
            this.vTUI(null); Extras.addHist('velha', me ? 'win' : 'lose');
            if(me) { State.tot[State.role === 'P' ? 'p' : 't'] += 50; UI.confetti(); } return;
        }
        if(this.vB.every(v => v !== null)) {
            this.vOver = true; document.getElementById('vst').innerText = '🤝 Empate!'; this.vTUI(null);
            State.tot.p += 10; State.tot.t += 10; Extras.addHist('velha', 'draw'); return;
        }
        this.vT = this.vT === 'P' ? 'T' : 'P';
        document.getElementById('vst').innerText = this.vT === State.role ? 'Sua vez!' : 'Vez do amor ' + (this.vT === 'P' ? '👑' : '🐢');
        this.vTUI(this.vT);
    },
    chkV: function() { for(const [a, b, c] of this.WL) { if(this.vB[a] && this.vB[a] === this.vB[b] && this.vB[b] === this.vB[c]) return [a,b,c]; } return null; },
    vTUI: function(t) { document.getElementById('vhp-p').classList.toggle('at', t === 'P'); document.getElementById('vhp-t').classList.toggle('at', t === 'T'); },
    vreset: function(snd) {
        this.vB = Array(9).fill(null); this.vT = 'P'; this.vOver = false;
        document.querySelectorAll('.vc').forEach(c => { c.innerText = ''; c.classList.remove('tk', 'wc'); });
        document.getElementById('vst').innerText = 'Novo jogo!'; this.vTUI('P'); State.stats.velha++;
        if(snd && State.isConn) State.send({t:'v-reset'});
        setTimeout(() => { if(!this.vOver) document.getElementById('vst').innerText = this.vT === State.role ? 'Sua vez!' : 'Vez do amor ' + (this.vT === 'P' ? '👑' : '🐢'); }, 1200);
    }
};