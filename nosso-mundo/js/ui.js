/* ════════ INTERFACE E ANIMAÇÕES (UI) ════════ */
const UI = {
    toastT: null,
    
    // Mostra aquela notificação preta embaixo
    toast: function(msg) {
        const el = document.getElementById('toast');
        el.innerText = msg; 
        el.classList.add('show');
        clearTimeout(this.toastT); 
        this.toastT = setTimeout(() => el.classList.remove('show'), 2400);
    },
    
    // Troca as abas do menu inferior
    goTab: function(t) {
        document.querySelectorAll('.tab').forEach(el => el.classList.remove('active'));
        document.querySelectorAll('.page').forEach(el => el.classList.remove('active'));
        document.getElementById('tab-' + t).classList.add('active');
        document.getElementById('page-' + t).classList.add('active');
        State.curTab = t;
        
        // Se abrir o chat, zera as notificações
        if(t === 'chat') { 
            State.unread = 0; 
            document.getElementById('cbd').style.display = 'none'; 
        }
        // Se abrir o placar, atualiza os dados
        if(t === 'score' && typeof Extras !== 'undefined') Extras.refreshScore();
    },
    
    // Abre um minigame específico
    openGame: function(g) {
        document.querySelectorAll('.gview').forEach(el => el.classList.remove('active'));
        document.getElementById('gv-' + g).classList.add('active');
        State.curGame = g;
        if(g === 'snake' && typeof Snake !== 'undefined') Snake.drawSnakeIdle();
    },
    
    // Fecha o minigame e volta para a lista
    closeGame: function() {
        document.querySelectorAll('.gview').forEach(el => el.classList.remove('active'));
        document.getElementById('gv-hub').classList.add('active');
        State.curGame = '';
        if(typeof Snake !== 'undefined') Snake.sRun = false; // Pausa a minhoca
    },
    
    // Copia o ID para a área de transferência
    copyId: function() {
        const id = document.getElementById('myid').innerText;
        if(navigator.clipboard) {
            navigator.clipboard.writeText(id).then(() => UI.toast('📋 Copiado!'));
        } else {
            const ta = document.createElement('textarea'); 
            ta.value = id; document.body.appendChild(ta); 
            ta.select(); document.execCommand('copy'); 
            ta.remove(); UI.toast('📋 Copiado!');
        }
    },
    
    // Solta confetes quando alguém ganha
    confetti: function() {
        const colors = ['#ff4d6d','#ff8fa3','#00b37e','#52c99b','#ffd700','#a855f7','#3b82f6'];
        for(let i=0; i<28; i++) {
            const el = document.createElement('div'); 
            el.className = 'confetti-piece';
            el.style.cssText = `left:${Math.random()*100}vw;top:${Math.random()*30-10}vh;background:${colors[Math.floor(Math.random()*colors.length)]};animation-delay:${Math.random()*.6}s;animation-duration:${.9+Math.random()*.6}s;transform:rotate(${Math.random()*360}deg);`;
            document.body.appendChild(el);
            setTimeout(() => el.remove(), 1600);
        }
    }
};