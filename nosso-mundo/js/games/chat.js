const Chat = {
    REACTS: ['❤️','😘','😂','🔥','👏','😭'],
    
    sm: function() {
        const inp = document.getElementById('cin');
        const text = inp.value.trim(); if(!text) return;
        if(!State.isConn) { UI.toast('Conecte ao amor 💔'); return; }
        
        const ts = State.now();
        State.send({t:'chat', sender: State.sym + ' ' + (State.role === 'P' ? 'Princesa' : 'Tartaruga'), text: text, ts: ts});
        this.addMsg(State.sym + ' Você', text, 'me', ts); 
        inp.value = ''; State.stats.msgs++;
    },
    
    recvMsg: function(d) {
        this.addMsg(d.sender, d.text, 'peer', d.ts); State.stats.msgs++;
        if(State.curTab !== 'chat') {
            State.unread++;
            const b = document.getElementById('cbd');
            b.style.display = 'flex'; b.innerText = State.unread > 9 ? '9+' : State.unread;
        }
    },
    
    sq: function(e) {
        if(!State.isConn) { UI.toast('Conecte ao amor 💔'); return; }
        State.send({t:'quick', e: e}); this.addMsg(State.sym + ' Você', e, 'me', State.now()); State.stats.reacts++;
    },
    
    recvQuick: function(e) {
        const ps = State.role === 'P' ? '🐢 Tartaruga' : '👑 Princesa';
        this.addMsg(ps, e, 'peer', State.now()); State.stats.reacts++;
    },
    
    addMsg: function(sender, text, side, ts) {
        const box = document.getElementById('cmsgs');
        const es = box.querySelector('.empt'); if(es) es.remove();
        
        const mid = 'm' + Date.now() + Math.random().toString(36).slice(2);
        const wrap = document.createElement('div'); wrap.className = 'mw ' + side; wrap.id = mid;
        const bub = document.createElement('div'); bub.className = 'mb'; bub.innerText = text;
        
        let pt;
        bub.addEventListener('touchstart', () => { pt = setTimeout(() => this.showRP(bub, mid), 550); }, {passive: true});
        bub.addEventListener('touchend', () => clearTimeout(pt), {passive: true});
        
        const meta = document.createElement('div'); meta.className = 'mmeta';
        meta.innerText = (side === 'me' ? '' : sender + ' · ') + (ts || '');
        const rr = document.createElement('div'); rr.className = 'mreacts'; rr.id = mid + '-r';
        
        wrap.append(bub, meta, rr); box.appendChild(wrap); box.scrollTop = box.scrollHeight;
    },
    
    showRP: function(bub, mid) {
        document.querySelectorAll('.rpk').forEach(el => el.remove());
        const pk = document.createElement('div'); pk.className = 'rpk';
        this.REACTS.forEach(e => {
            const b = document.createElement('span'); b.className = 'rpe'; b.innerText = e;
            b.onclick = () => { this.addReact(mid, e); pk.remove(); State.stats.reacts++; };
            pk.appendChild(b);
        });
        bub.parentNode.insertBefore(pk, bub);
        setTimeout(() => { if(pk.parentNode) pk.remove(); }, 3000);
    },
    
    addReact: function(mid, e) {
        const row = document.getElementById(mid + '-r'); if(!row) return;
        const ex = [...row.children].find(el => el.dataset.e === e);
        if(ex) {
            ex.dataset.count = parseInt(ex.dataset.count || 1) + 1;
            ex.querySelector('.rc').innerText = ex.dataset.count;
        } else {
            const p = document.createElement('span'); p.className = 'rpill'; p.dataset.e = e; p.dataset.count = 1; p.innerHTML = `${e} <span class="rc">1</span>`; row.appendChild(p);
        }
    },
    
    st2: function() { if(!State.isConn) return; clearTimeout(State.typTO); State.send({t:'typing'}); },
    
    showTyping: function() {
        const el = document.getElementById('tyind');
        el.innerHTML = `${State.role === 'P' ? '🐢' : '👑'} digitando <span class="td"></span><span class="td"></span><span class="td"></span>`;
        clearTimeout(State.typTO); State.typTO = setTimeout(() => { el.innerHTML = ''; }, 2500);
    }
};