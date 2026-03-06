// ════════ BATALHA DE CLIQUES (Click War) ════════
const ClickWar = {
    myScore: 0, peerScore: 0, timeLeft: 10.0,
    timerInt: null, isActive: false,

    // Envia o convite para o telemóvel do amor
    invite: function() {
        if(!State.isConn) { UI.toast('Conecte ao amor primeiro! 💔'); return; }
        document.querySelector('#cw-setup button').style.display = 'none';
        document.getElementById('cw-wait').style.display = 'block';
        State.send({ t: 'cw-invite' });
    },

    // O que acontece no telemóvel de quem recebe o convite
    receiveInvite: function() {
        document.querySelector('#cw-setup button').style.display = 'none';
        document.getElementById('cw-wait').style.display = 'none';
        document.getElementById('cw-accept').style.display = 'block';
        UI.toast('Desafio de Cliques recebido! ⚔️');
    },

    // Aceita e dispara a contagem decrescente em ambos
    accept: function() {
        State.send({ t: 'cw-accept' });
        this.startCountdown();
    },

    // Contagem 3, 2, 1...
    startCountdown: function() {
        document.getElementById('cw-setup').style.display = 'none';
        document.getElementById('cw-game').style.display = 'block';
        document.getElementById('cw-result').style.display = 'none';
        
        this.myScore = 0; this.peerScore = 0; this.timeLeft = 10.0;
        this.updateUI();
        
        const btn = document.getElementById('cw-btn');
        btn.disabled = true;
        
        let count = 3;
        btn.innerText = "PREPARAR... " + count;
        
        const cd = setInterval(() => {
            count--;
            if(count > 0) {
                btn.innerText = "PREPARAR... " + count;
            } else {
                clearInterval(cd);
                this.startGame();
            }
        }, 1000);
    },

    // Começa os 10 segundos de cliques frenéticos
    startGame: function() {
        this.isActive = true;
        const btn = document.getElementById('cw-btn');
        btn.disabled = false;
        btn.innerText = "CLIQUE MÁXIMO! 🔥";
        document.getElementById('cw-timer').style.color = "var(--accent)";
        
        this.timerInt = setInterval(() => {
            this.timeLeft -= 0.1;
            if(this.timeLeft <= 0) {
                this.timeLeft = 0;
                this.endGame();
            }
            document.getElementById('cw-timer').innerText = this.timeLeft.toFixed(1);
            
            // Fica vermelho nos últimos 3 segundos
            if(this.timeLeft <= 3.0) {
                document.getElementById('cw-timer').style.color = "var(--p)";
            }
        }, 100);
    },

    // Quando clicas no botão gigante
    click: function(e) {
        if(!this.isActive) return;
        e.preventDefault(); // Previne zoom ou scroll no telemóvel ao clicar rápido
        
        this.myScore++;
        document.getElementById('cw-my-score').innerText = this.myScore;
        State.send({ t: 'cw-click', v: this.myScore });
    },

    // Quando o telemóvel recebe o clique do parceiro
    receiveClick: function(v) {
        this.peerScore = v;
        document.getElementById('cw-peer-score').innerText = this.peerScore;
    },

    updateUI: function() {
        document.getElementById('cw-my-score').innerText = this.myScore;
        document.getElementById('cw-peer-score').innerText = this.peerScore;
        document.getElementById('cw-timer').innerText = "10.0";
        document.getElementById('cw-my-sym').innerText = State.sym;
        document.getElementById('cw-peer-sym').innerText = State.role === 'P' ? '🐢' : '👑';
    },

    // Fim do tempo!
    endGame: function() {
        this.isActive = false;
        clearInterval(this.timerInt);
        document.getElementById('cw-btn').disabled = true;
        document.getElementById('cw-btn').innerText = "TEMPO ESGOTADO!";
        
        setTimeout(() => {
            document.getElementById('cw-game').style.display = 'none';
            document.getElementById('cw-result').style.display = 'block';
            
            const resEl = document.getElementById('cw-winner-text');
            if(this.myScore > this.peerScore) {
                resEl.innerText = "🏆 VOCÊ VENCEU!";
                resEl.style.color = "var(--g)";
                UI.confetti();
                Extras.addHist('cw', 'win');
                State.tot[State.role === 'P' ? 'p' : 't'] += 40; // 40 pontos de recompensa
            } else if(this.peerScore > this.myScore) {
                resEl.innerText = "💔 O AMOR VENCEU!";
                resEl.style.color = "var(--p)";
                Extras.addHist('cw', 'lose');
            } else {
                resEl.innerText = "🤝 EMPATE ÉPICO!";
                resEl.style.color = "var(--sub)";
                Extras.addHist('cw', 'draw');
            }
        }, 1500); // Espera 1.5s para criar suspense
    },

    // Reiniciar para jogar de novo
    reset: function(sendRemote = true) {
        document.getElementById('cw-setup').style.display = 'block';
        document.getElementById('cw-game').style.display = 'none';
        document.getElementById('cw-result').style.display = 'none';
        
        document.querySelector('#cw-setup button').style.display = 'block';
        document.getElementById('cw-wait').style.display = 'none';
        document.getElementById('cw-accept').style.display = 'none';
        
        if(sendRemote && State.isConn) State.send({ t: 'cw-reset' });
    }
};