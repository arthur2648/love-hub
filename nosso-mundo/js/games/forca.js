// ════════ FORCA DO CASAL ════════
const Forca = {
    word: '', hint: '', guessed: [], errors: 0, maxErrors: 6,
    isCreator: false, isActive: false,
    
    init: function() {
        this.resetGame();
    },

    // Quem cria a palavra executa isto
    sendWord: function() {
        if(!State.isConn) { UI.toast('Conecte ao amor para enviar o desafio! 💔'); return; }
        
        const wIn = document.getElementById('forca-word-in').value.toUpperCase().trim();
        const hIn = document.getElementById('forca-hint-in').value.trim();
        
        if(!wIn || !/^[A-Z\s]+$/.test(wIn)) {
            UI.toast('Digite uma palavra válida (apenas letras, sem acentos)!'); return;
        }
        
        this.word = wIn;
        this.hint = hIn || 'Sem dica!';
        this.isCreator = true;
        this.isActive = true;
        this.guessed = [];
        this.errors = 0;
        
        // Envia a palavra em segredo para o celular do amor
        State.send({ t: 'forca-req', w: this.word, h: this.hint });
        
        document.getElementById('forca-setup').style.display = 'none';
        document.getElementById('forca-game').style.display = 'block';
        
        document.getElementById('forca-status').innerText = 'Seu amor está adivinhando... 👀';
        document.getElementById('forca-hint-display').innerText = 'Sua Dica: ' + this.hint;
        document.getElementById('forca-keyboard').style.display = 'none'; // Quem cria não joga
        
        this.updateBoard();
    },

    // Quem recebe a palavra executa isto
    receiveWord: function(w, h) {
        this.word = w;
        this.hint = h;
        this.isCreator = false;
        this.isActive = true;
        this.guessed = [];
        this.errors = 0;
        
        document.getElementById('forca-setup').style.display = 'none';
        document.getElementById('forca-game').style.display = 'block';
        
        document.getElementById('forca-status').innerText = 'Adivinhe a palavra secreta!';
        document.getElementById('forca-hint-display').innerText = 'Dica: ' + this.hint;
        document.getElementById('forca-keyboard').style.display = 'flex';
        document.getElementById('forca-btn-reset').style.display = 'none';
        
        this.buildKeyboard();
        this.updateBoard();
        UI.toast('Novo desafio da Forca! 🔤');
    },

    // Constrói o teclado na tela
    buildKeyboard: function() {
        const kb = document.getElementById('forca-keyboard');
        kb.innerHTML = '';
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
        letters.forEach(l => {
            const btn = document.createElement('button');
            btn.className = 'forca-key';
            btn.innerText = l;
            btn.onclick = () => this.guess(l);
            kb.appendChild(btn);
        });
    },

    // Clica em uma letra
    guess: function(l) {
        if(!this.isActive || this.isCreator || this.guessed.includes(l)) return;
        
        this.guessed.push(l);
        State.send({ t: 'forca-guess', l: l });
        this.processGuess(l);
    },

    receiveGuess: function(l) {
        this.guessed.push(l);
        this.processGuess(l);
    },

    processGuess: function(l) {
        // Atualiza a cor da tecla apertada
        if(!this.isCreator) {
            const btns = document.querySelectorAll('.forca-key');
            btns.forEach(b => {
                if(b.innerText === l) {
                    b.classList.add('used');
                    if(this.word.includes(l)) b.classList.add('correct');
                    else b.classList.add('wrong');
                }
            });
        }
        
        if(!this.word.includes(l)) {
            this.errors++;
            UI.toast('Letra ' + l + ' não existe! 😬');
        }
        
        this.updateBoard();
        this.checkEnd();
    },

    updateBoard: function() {
        // Atualiza Corações (Vidas)
        const livesStr = '❤️'.repeat(this.maxErrors - this.errors) + '🤍'.repeat(this.errors);
        document.getElementById('forca-lives').innerText = livesStr;
        
        // Atualiza os tracinhos da Palavra
        let display = '';
        for(let i=0; i<this.word.length; i++) {
            const char = this.word[i];
            if(char === ' ') {
                display += '   '; // Espaço maior entre palavras
            } else if(this.guessed.includes(char) || !this.isActive) {
                display += char + ' ';
            } else {
                display += '_ ';
            }
        }
        document.getElementById('forca-word-display').innerText = display;
    },

    checkEnd: function() {
        let won = true;
        for(let i=0; i<this.word.length; i++) {
            if(this.word[i] !== ' ' && !this.guessed.includes(this.word[i])) won = false;
        }
        
        if(won) {
            this.isActive = false;
            document.getElementById('forca-status').innerText = '🎉 Palavra Descoberta!';
            document.getElementById('forca-btn-reset').style.display = 'inline-block';
            if(!this.isCreator) {
                UI.confetti();
                Extras.addHist('forca', 'win');
                State.tot[State.role === 'P' ? 'p' : 't'] += 40; // Dá 40 pontos para quem acertar
            }
        } else if(this.errors >= this.maxErrors) {
            this.isActive = false;
            document.getElementById('forca-status').innerText = '💔 Enforcado! A palavra era:';
            this.updateBoard(); // Revela a palavra inteira
            document.getElementById('forca-btn-reset').style.display = 'inline-block';
            if(!this.isCreator) Extras.addHist('forca', 'lose');
        }
    },

    resetReq: function() {
        this.resetGame();
        State.send({ t: 'forca-reset' });
    },

    resetGame: function() {
        this.isActive = false;
        this.word = '';
        this.hint = '';
        this.guessed = [];
        this.errors = 0;
        
        document.getElementById('forca-setup').style.display = 'block';
        document.getElementById('forca-game').style.display = 'none';
        document.getElementById('forca-word-in').value = '';
        document.getElementById('forca-hint-in').value = '';
        document.getElementById('forca-btn-reset').style.display = 'none';
    }
};