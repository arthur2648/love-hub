// ════════ SINCRONIA DE CORAÇÕES ════════
const Sync = {
    amITouching: false,
    isPeerTouching: false,
    beatInterval: null,
    hasLogged: false,

    // Quando você encosta o dedo na tela
    touchStart: function(e) {
        if(e) e.preventDefault(); // Evita que o celular abra o menu de clique direito
        if(this.amITouching) return;
        
        this.amITouching = true;
        document.getElementById('sync-btn').classList.add('active');
        
        if(State.isConn) State.send({ t: 'sync-down' });
        this.checkSync();
    },

    // Quando você solta o dedo da tela
    touchEnd: function(e) {
        if(e) e.preventDefault();
        if(!this.amITouching) return;
        
        this.amITouching = false;
        document.getElementById('sync-btn').classList.remove('active');
        
        if(State.isConn) State.send({ t: 'sync-up' });
        this.checkSync();
    },

    // Quando o celular recebe o aviso que a outra pessoa tocou na tela dela
    remoteDown: function() {
        this.isPeerTouching = true;
        document.getElementById('sync-arena').classList.add('peer-active');
        
        // Se eu NÃO estiver tocando, eu sinto a vibração do coração dela no meu celular
        if(!this.amITouching) this.startHeartbeat();
        
        this.checkSync();
    },

    // Quando a outra pessoa solta o dedo
    remoteUp: function() {
        this.isPeerTouching = false;
        document.getElementById('sync-arena').classList.remove('peer-active');
        
        this.stopHeartbeat();
        this.checkSync();
    },

    // Cria o padrão de vibração de um coração humano (Tum-Tum... Tum-Tum)
    startHeartbeat: function() {
        if(this.beatInterval) return;
        
        // Vibra por 100ms, pausa 100ms, vibra 100ms
        const beat = () => { if(navigator.vibrate) navigator.vibrate([100, 100, 100]); };
        
        beat(); // Bate a primeira vez imediatamente
        this.beatInterval = setInterval(beat, 1200); // Repete a cada 1.2 segundos
    },

    stopHeartbeat: function() {
        clearInterval(this.beatInterval);
        this.beatInterval = null;
    },

    // Verifica o estado geral (Eu tocando, Ela tocando, ou os Dois)
    checkSync: function() {
        const arena = document.getElementById('sync-arena');
        const stat = document.getElementById('sync-status');
        
        // MÁGICA: Os dois estão com o dedo na tela ao mesmo tempo!
        if(this.amITouching && this.isPeerTouching) {
            arena.classList.add('synced');
            stat.innerText = '✨ CONECTADOS ✨';
            
            // Troca o Tum-Tum por uma vibração contínua e forte de 2 segundos
            this.stopHeartbeat();
            if(navigator.vibrate) navigator.vibrate(2000); 
            
            // Registra no histórico que vocês se "tocaram" virtualmente hoje
            if(!this.hasLogged) {
                Extras.addHist('cw', 'play'); // Salva com o ícone genérico, pode adaptar depois
                this.hasLogged = true;
            }
        } else {
            // Desfaz a mágica se alguém soltar
            arena.classList.remove('synced');
            this.hasLogged = false;
            
            if(this.isPeerTouching && !this.amITouching) {
                stat.innerText = 'O amor está a tocar a tela... 💓';
                this.startHeartbeat();
            } else if(this.amITouching && !this.isPeerTouching) {
                stat.innerText = 'Aguardando o toque do amor...';
                this.stopHeartbeat();
            } else {
                stat.innerText = 'Aguardando o amor...';
                this.stopHeartbeat();
            }
        }
    }
};