// ════════ PEDRA PAPEL E TESOURA ════════
const PPT = {
    pptScore: {p:0, t:0, d:0}, 
    pptRounds: [], 
    pptWait: false, 
    pptMy: null, 
    pptTheirsSecret: null, // O cofre onde guardamos a jogada do outro

    init: function() {
        this.pptScore = {p:0, t:0, d:0}; 
        this.pptRounds = []; 
        this.pptWait = false; 
        this.pptMy = null; 
        this.pptTheirsSecret = null;
        
        document.getElementById('pptp').innerText = '0'; 
        document.getElementById('pptt').innerText = '0'; 
        document.getElementById('pptd').innerText = '0';
        document.getElementById('pptme').innerText = '❓'; 
        document.getElementById('pptpeer').innerText = '❓'; 
        document.getElementById('pptres').innerText = '';
        document.getElementById('pptst').innerText = 'Escolha sua jogada!'; 
        
        this.renderRounds();
    },

    play: function(c) {
        if(!State.isConn) { UI.toast('Conecte ao amor 💔'); return; }
        if(this.pptWait) { UI.toast('Aguardando o amor... ⏳'); return; }
        if(this.pptRounds.length >= 5) { UI.toast('Jogo encerrado! Reinicie 🔄'); return; }
        
        // Limpa o texto de vitória da rodada anterior se houver
        document.getElementById('pptres').innerText = '';
        
        this.pptMy = c; 
        document.getElementById('pptme').innerText = c; 
        document.getElementById('pptme').classList.add('shake');
        setTimeout(() => document.getElementById('pptme').classList.remove('shake'), 600);
        
        // Envia a jogada para o amor
        State.send({t:'ppt', c: c});
        
        if(this.pptTheirsSecret) {
            // Se o amor já tinha jogado (e a jogada estava no cofre), revelamos e resolvemos!
            const them = this.pptTheirsSecret;
            this.pptTheirsSecret = null;
            
            document.getElementById('pptpeer').innerText = them;
            document.getElementById('pptpeer').classList.add('shake');
            this.resolve(this.pptMy, them);
        } else {
            // Se eu joguei primeiro, tenho que esperar!
            this.pptWait = true;
            document.getElementById('pptst').innerText = 'Aguardando o amor... 💭';
        }
    },

    recv: function(theirC) {
        if(!this.pptMy) {
            // O amor jogou primeiro. Guardamos a jogada em segredo!
            this.pptTheirsSecret = theirC;
            
            document.getElementById('pptpeer').innerText = '🔒'; // Mostra um cadeado em vez da jogada
            document.getElementById('pptpeer').classList.add('shake');
            setTimeout(() => document.getElementById('pptpeer').classList.remove('shake'), 600);
            
            document.getElementById('pptst').innerText = 'Amor já escolheu! Sua vez! 👇';
        } else {
            // Eu já tinha jogado, e agora chegou a jogada do amor. Revelamos!
            document.getElementById('pptpeer').innerText = theirC; 
            document.getElementById('pptpeer').classList.add('shake');
            setTimeout(() => document.getElementById('pptpeer').classList.remove('shake'), 600); 
            
            this.resolve(this.pptMy, theirC);
        }
    },

    resolve: function(me, them) {
        const wins = {'✊':'✌️', '✋':'✊', '✌️':'✋'}; 
        let res, rclass;
        
        if(me === them) { 
            res = '🤝 Empate!'; 
            rclass = 'draw'; 
            this.pptScore.d++; 
        } else if(wins[me] === them) { 
            res = '🏆 Você ganhou a rodada!'; 
            rclass = 'win'; 
            this.pptScore[State.role === 'P' ? 'p' : 't']++; 
            UI.confetti(); 
        } else { 
            res = '💔 Você perdeu a rodada!'; 
            rclass = 'lose'; 
            this.pptScore[State.role === 'P' ? 't' : 'p']++; 
        }
        
        // Atualiza UI
        document.getElementById('pptp').innerText = this.pptScore.p; 
        document.getElementById('pptt').innerText = this.pptScore.t;
        document.getElementById('pptd').innerText = this.pptScore.d; 
        document.getElementById('pptres').innerText = res;
        
        this.pptRounds.push(rclass); 
        this.renderRounds(); 
        
        // Limpa estado para a próxima rodada
        this.pptWait = false; 
        this.pptMy = null; 
        this.pptTheirsSecret = null;
        
        const total = this.pptScore.p + this.pptScore.t + this.pptScore.d;
        
        if(total >= 5) {
            // Fim da Melhor de 5
            const winner = this.pptScore.p > this.pptScore.t ? (State.role === 'P' ? '👑 Você ganhou o set!' : '🐢 Você ganhou o set!') 
                         : (this.pptScore.t > this.pptScore.p ? (State.role === 'P' ? '🐢 O amor ganhou o set!' : '👑 O amor ganhou o set!') 
                         : '🤝 Empate no set!');
            
            document.getElementById('pptst').innerText = winner; 
            
            const myTotal = this.pptScore[State.role === 'P' ? 'p' : 't'];
            const theirTotal = this.pptScore[State.role === 'P' ? 't' : 'p'];
            Extras.addHist('ppt', myTotal > theirTotal ? 'win' : (myTotal === theirTotal ? 'draw' : 'lose'));
        } else { 
            // Prepara para a próxima rodada após 2 segundos (limpa a mesa)
            setTimeout(() => {
                if (this.pptRounds.length < 5 && !this.pptMy && !this.pptTheirsSecret) {
                    document.getElementById('pptst').innerText = `Escolha sua jogada! (Rodada ${total + 1}/5)`;
                    document.getElementById('pptme').innerText = '❓';
                    document.getElementById('pptpeer').innerText = '❓';
                    document.getElementById('pptres').innerText = '';
                }
            }, 2500);
        }
    },

    renderRounds: function() {
        const el = document.getElementById('ppt-rounds'); 
        el.innerHTML = '';
        for(let i = 0; i < 5; i++) {
            const d = document.createElement('div'); 
            d.className = 'rd' + (this.pptRounds[i] ? ' rd' + this.pptRounds[i][0] : '');
            d.innerText = this.pptRounds[i] ? {win:'W', lose:'L', draw:'D'}[this.pptRounds[i]] : (i + 1); 
            el.appendChild(d);
        }
    }
};