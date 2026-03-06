const NS = {
    nsSecret: 0, nsInput: '', nsTries: [], nsOver: false,
    init: function() {
        this.nsSecret = Math.floor(Math.random() * 100) + 1; this.nsInput = ''; this.nsTries = []; this.nsOver = false;
        document.getElementById('nsd').innerText = '?'; document.getElementById('nsh').innerText = 'Faça seu primeiro palpite!';
        document.getElementById('nsh').style.color = 'var(--sub)'; document.getElementById('nstries').innerHTML = '';
    },
    k: function(key) {
        if(this.nsOver) return;
        if(key === 'del') { this.nsInput = this.nsInput.slice(0, -1); }
        else if(key === 'go') {
            if(!this.nsInput) return;
            const n = parseInt(this.nsInput);
            if(n < 1 || n > 100) { UI.toast('Digite um número entre 1 e 100'); this.nsInput = ''; document.getElementById('nsd').innerText = '?'; return; }
            this.nsTries.push(n); this.nsInput = '';
            const ht = document.getElementById('nstries'); const tag = document.createElement('span');
            if(n === this.nsSecret) {
                tag.className = 'ns-t'; tag.innerText = '✓' + n; ht.appendChild(tag); document.getElementById('nsd').innerText = n;
                document.getElementById('nsh').innerText = '🎉 Acertou em ' + this.nsTries.length + ' tentativa(s)!'; document.getElementById('nsh').style.color = 'var(--g)';
                this.nsOver = true; UI.confetti(); Extras.addHist('ns', 'win'); State.stats.quiz++;
            } else if(n < this.nsSecret) {
                tag.className = 'ns-t lo'; tag.innerText = '↑' + n; ht.appendChild(tag); document.getElementById('nsd').innerText = n;
                document.getElementById('nsh').innerText = '📈 Maior! Tentativa ' + this.nsTries.length; document.getElementById('nsh').style.color = '#2e86de';
            } else {
                tag.className = 'ns-t hi'; tag.innerText = '↓' + n; ht.appendChild(tag); document.getElementById('nsd').innerText = n;
                document.getElementById('nsh').innerText = '📉 Menor! Tentativa ' + this.nsTries.length; document.getElementById('nsh').style.color = 'var(--p)';
            }
            State.send({t:'ns-hint', n: n, hint: n === this.nsSecret ? '=' : (n < this.nsSecret ? 'up' : 'down')});
        } else {
            if(this.nsInput.length >= 3) return; this.nsInput += key; document.getElementById('nsd').innerText = this.nsInput || '?';
        }
    },
    recvHint: function(d) { UI.toast((d.hint === '=' ? '🎉 Acertou!' : d.hint === 'up' ? '📈 Maior que ' + d.n : '📉 Menor que ' + d.n)); }
};