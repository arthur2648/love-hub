/* ════════ CONNECTION & INIT (Lógica Base) ════════ */
const App = {
    // Inicia a aplicação quando escolhes o perfil
    init: function(r) {
        State.role = r; 
        State.sym = r === 'P' ? '👑' : '🐢'; 
        State.myClr = r === 'P' ? '#ff4d6d' : '#00b37e';
        document.body.dataset.role = r;
        document.getElementById('login').style.display = 'none';
        
        const app = document.getElementById('app'); 
        app.style.display = 'flex'; 
        app.style.flexDirection = 'column';
        
        document.getElementById('tav').innerText = State.sym;
        document.getElementById('tnm').innerText = State.sym + ' ' + (r === 'P' ? 'Princesa' : 'Tartaruga');
        
        // Gera o ID do PeerJS
        const pid = (r === 'P' ? 'Princesa' : 'Tartaruga') + '-' + Math.floor(Math.random() * 9000 + 1000);
        State.peer = new Peer(pid, { debug: 0 });
        
        State.peer.on('open', id => { document.getElementById('myid').innerText = id; });
        State.peer.on('connection', c => { State.conn = c; this.setupConn(); });
        State.peer.on('error', e => UI.toast('⚠️ ' + e.type));
        
        // Adiciona suporte a teclado (PC)
        document.addEventListener('keydown', e => {
            const m = { ArrowUp:'UP', ArrowDown:'DOWN', ArrowLeft:'LEFT', ArrowRight:'RIGHT' };
            if(m[e.key] && typeof Snake !== 'undefined') { e.preventDefault(); Snake.sd(m[e.key]); }
            if(e.key === 'Enter' && typeof Chat !== 'undefined') Chat.sm();
        });
        
        // Inicia as Engines dos jogos (se existirem na página)
        if(typeof Memoria !== 'undefined') Memoria.init(); 
        if(typeof Quiz !== 'undefined') Quiz.init(); 
        if(typeof NS !== 'undefined') NS.init(); 
        if(typeof PPT !== 'undefined') PPT.init(); 
        if(typeof Snake !== 'undefined') Snake.drawSnakeIdle();
        if(typeof Lousa !== 'undefined') Lousa.init();
        if(typeof Forca !== 'undefined') Forca.init();
    },

    openC: function() { document.getElementById('cmod').classList.add('open'); },
    closeC: function() { document.getElementById('cmod').classList.remove('open'); },

    // Conecta usando o ID colado
    connectPeer: function() {
        const tid = document.getElementById('tid').value.trim();
        if(!tid) { UI.toast('Cole o código do amor 💕'); return; }
        State.conn = State.peer.connect(tid, { reliable: true }); 
        this.setupConn(); 
        this.closeC();
    },

    // Gerencia o fluxo de dados entre os dois telemóveis
    setupConn: function() {
        State.conn.on('open', () => {
            State.isConn = true;
            document.getElementById('tst').innerText = '💚 Conectado ao amor';
            document.getElementById('tst').classList.add('on');
            document.querySelector('.tcon').innerText = '💚 Online';
            UI.toast('💕 Amor conectado!');
        });
        
        // Roteador de funções (Quando um telemóvel envia, o outro processa aqui)
        State.conn.on('data', d => {
            if(d.t === 'chat') Chat.recvMsg(d);
            else if(d.t === 'typing') Chat.showTyping();
            else if(d.t === 'quick') Chat.recvQuick(d.e);
            else if(d.t === 'v-play') Velha.remoteVPlay(d.i, d.s);
            else if(d.t === 'v-reset') Velha.vreset(false);
            else if(d.t === 'snake') Snake.updSScore(d.r, d.v);
            else if(d.t === 'mood') Mood.recv(d);
            else if(d.t === 'ppt') PPT.recv(d.c);
            else if(d.t === 'ns-hint') NS.recvHint(d);
            
            // ── LOUSA MÁGICA ──
            else if(d.t === 'lousa-line') Lousa.remoteLine(d);
            else if(d.t === 'lousa-dot') Lousa.remoteDot(d);
            else if(d.t === 'lousa-clear') Lousa.clear(false);

            // ── FORCA DO CASAL ──
            else if(d.t === 'forca-req') Forca.receiveWord(d.w, d.h);
            else if(d.t === 'forca-guess') Forca.receiveGuess(d.l);
            else if(d.t === 'forca-reset') Forca.resetGame();

            // ── BATALHA DE CLIQUES ──
            else if(d.t === 'cw-invite') ClickWar.receiveInvite();
            else if(d.t === 'cw-accept') ClickWar.startCountdown();
            else if(d.t === 'cw-click') ClickWar.receiveClick(d.v);
            else if(d.t === 'cw-reset') ClickWar.reset(false);
            
            // ── SINCRONIA DE CORAÇÕES ──
            else if(d.t === 'sync-down') Sync.remoteDown();
            else if(d.t === 'sync-up') Sync.remoteUp();
        });
        
        State.conn.on('close', () => {
            State.isConn = false;
            document.getElementById('tst').innerText = '🔴 Desconectado';
            document.getElementById('tst').classList.remove('on');
            document.querySelector('.tcon').innerText = '🔗 Conectar';
            UI.toast('Conexão encerrada 💔');
        });
    }
};