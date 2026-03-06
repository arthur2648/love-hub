// ════════ HUMOR E EXTRAS (SCORE) ════════

const Mood = {
    pick: function(el, e, lbl) {
        document.querySelectorAll('.moodbtn').forEach(b => b.classList.remove('sel'));
        el.classList.add('sel'); 
        State.selMood = { e: e, lbl: lbl };
        document.getElementById('mnr').style.display = 'block'; 
        document.getElementById('msend').style.display = 'block';
    },

    confirm: function() {
        if(!State.selMood) return;
        if(!State.isConn) { UI.toast('Conecte ao amor 💔'); return; }
        
        const note = document.getElementById('mnote').value.trim();
        const d = { 
            t: 'mood', 
            who: State.role === 'P' ? 'Princesa' : 'Tartaruga', 
            s: State.sym, 
            e: State.selMood.e, 
            lbl: State.selMood.lbl, 
            note: note, 
            ts: State.now() 
        };
        
        State.send(d); 
        this.addMoodItem(d, true);
        
        document.querySelectorAll('.moodbtn').forEach(b => b.classList.remove('sel'));
        document.getElementById('mnote').value = ''; 
        document.getElementById('mnr').style.display = 'none'; 
        document.getElementById('msend').style.display = 'none';
        State.selMood = null; 
        UI.toast('Humor enviado! 💌');
    },

    recv: function(d) { 
        this.addMoodItem(d, false); 
        UI.toast(d.s + ' ' + d.lbl + '!'); 
    },

    addMoodItem: function(d, mine) {
        const box = document.getElementById('mhist'); 
        const es = box.querySelector('.empt'); 
        if(es) es.remove();
        
        const item = document.createElement('div'); 
        item.className = 'mhi';
        item.innerHTML = `
            <div class="mhs">${d.e}</div>
            <div class="mhif">
                <div class="mhw">${mine ? 'Você' : d.s + ' ' + d.who}: <b>${d.lbl}</b></div>
                ${d.note ? `<div class="mhn">"${d.note}"</div>` : ''}  
                <div class="mhwh">${d.ts}</div>
            </div>`;
        box.insertBefore(item, box.firstChild);
    }
};

const Extras = {
    addHist: function(game, result) {
        // Ícones e nomes atualizados com todos os jogos
        const icons = { velha: '🎯', snake: '🐍', mem: '🃏', quiz: '💝', ns: '🔢', ppt: '✊', forca: '🔤', cw: '⚡' };
        const names = { velha: 'Jogo da Velha', snake: 'Snake Battle', mem: 'Jogo da Memória', quiz: 'Quiz do Amor', ns: 'Número Secreto', ppt: 'Pedra Papel Tesoura', forca: 'Forca do Casal', cw: 'Batalha Cliques' };
        const res = { win: '🏆 Vitória', lose: '💔 Derrota', draw: '🤝 Empate', play: '🎮 Jogou' };
        const rc = { win: 'win', lose: 'lose', draw: 'draw', play: 'win' };
        
        const box = document.getElementById('mhist2'); 
        const es = box.querySelector('.empt'); 
        if(es) es.remove();
        
        const item = document.createElement('div'); 
        item.className = 'hitem';
        item.innerHTML = `
            <div class="hico">${icons[game]}</div>
            <div class="hinf">
                <div class="htit">${names[game]}</div>
                <div class="hsub">${State.now()}</div>
            </div>
            <div class="hres ${rc[result]}">${res[result]}</div>`;
        box.insertBefore(item, box.firstChild);
        
        // Atribui pontos gerais (Forca e ClickWar atribuem 40 pontos diretamente no código deles para vitórias)
        if(result === 'win' && game !== 'forca' && game !== 'cw') {
            State.tot[State.role === 'P' ? 'p' : 't'] += 50;
        }
        if(result === 'draw') { 
            State.tot.p += 10; 
            State.tot.t += 10; 
        }
    },

    refreshScore: function() {
        document.getElementById('tot-p').innerText = State.tot.p; 
        document.getElementById('tot-t').innerText = State.tot.t;
        document.getElementById('st-v').innerText = State.stats.velha; 
        document.getElementById('st-s').innerText = State.stats.snakeBest;
        document.getElementById('st-m').innerText = State.stats.mem; 
        document.getElementById('st-q').innerText = State.stats.quiz;
        document.getElementById('st-c').innerText = State.stats.msgs; 
        document.getElementById('st-r').innerText = State.stats.reacts;
    }
};