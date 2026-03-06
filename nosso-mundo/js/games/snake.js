const Snake = {
    BOX: 20, COLS: 15, ROWS: 15, snk: [], food: {}, sDir: 'RIGHT', dq: [], spts: 0, sRun: false, sLast: 0, sSpd: 175,
    start: function() {
        if(this.sRun) return;
        this.snk = [{x:7,y:7}, {x:6,y:7}, {x:5,y:7}]; this.sDir = 'RIGHT'; this.dq = []; this.spts = 0; this.sSpd = 175; this.sRun = true;
        this.spawnF(); this.updSScore(State.role === 'P' ? 'Princesa' : 'Tartaruga', 0);
        document.getElementById('sov').classList.add('hid'); requestAnimationFrame((t) => this.sLoop(t));
    },
    spawnF: function() {
        let fx, fy; do { fx = Math.floor(Math.random() * this.COLS); fy = Math.floor(Math.random() * this.ROWS); } while(this.snk.some(s => s.x === fx && s.y === fy));
        this.food = { x: fx, y: fy };
    },
    sd: function(d) {
        const last = this.dq.length > 0 ? this.dq[this.dq.length - 1] : this.sDir;
        const opp = { UP: 'DOWN', DOWN: 'UP', LEFT: 'RIGHT', RIGHT: 'LEFT' };
        if(d !== opp[last] && this.dq.length < 3) this.dq.push(d);
    },
    sLoop: function(ts) {
        if(!this.sRun) return;
        if(ts - this.sLast >= this.sSpd) {
            this.sLast = ts; if(this.dq.length > 0) this.sDir = this.dq.shift();
            const h = { ...this.snk[0] };
            if(this.sDir === 'UP') h.y--; if(this.sDir === 'DOWN') h.y++; if(this.sDir === 'LEFT') h.x--; if(this.sDir === 'RIGHT') h.x++;
            if(h.x < 0 || h.x >= this.COLS || h.y < 0 || h.y >= this.ROWS || this.snk.some(s => s.x === h.x && s.y === h.y)) {
                this.sRun = false; if(this.spts > State.stats.snakeBest) State.stats.snakeBest = this.spts;
                document.getElementById('sov').innerHTML = `<div class="oe">💔</div><div class="ot">Fim de Jogo!</div><div class="os">Pontos: ${this.spts}</div>`;
                document.getElementById('sov').classList.remove('hid'); Extras.addHist('snake', 'play'); return;
            }
            this.snk.unshift(h);
            if(h.x === this.food.x && h.y === this.food.y) {
                this.spts += 10; this.sSpd = Math.max(80, this.sSpd - 2); this.spawnF();
                const rname = State.role === 'P' ? 'Princesa' : 'Tartaruga';
                this.updSScore(rname, this.spts); State.send({t:'snake', r: rname, v: this.spts}); State.tot[State.role === 'P' ? 'p' : 't'] += 10;
            } else { this.snk.pop(); }
            this.drawSnake();
        }
        requestAnimationFrame((t) => this.sLoop(t));
    },
    drawSnake: function() {
        const cvs = document.getElementById('sc'); const ctx = cvs.getContext('2d', { alpha: false });
        ctx.fillStyle = '#0d1b2a'; ctx.fillRect(0, 0, 300, 300); ctx.strokeStyle = '#13243a'; ctx.lineWidth = 0.5;
        for(let i = 0; i <= this.COLS; i++) { ctx.beginPath(); ctx.moveTo(i * this.BOX, 0); ctx.lineTo(i * this.BOX, 300); ctx.stroke(); }
        for(let j = 0; j <= this.ROWS; j++) { ctx.beginPath(); ctx.moveTo(0, j * this.BOX); ctx.lineTo(300, j * this.BOX); ctx.stroke(); }
        ctx.shadowColor = '#ff4d6d'; ctx.shadowBlur = 10; ctx.fillStyle = '#ff4d6d';
        ctx.beginPath(); ctx.arc(this.food.x * this.BOX + this.BOX / 2, this.food.y * this.BOX + this.BOX / 2, this.BOX / 2 - 3, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
        this.snk.forEach((s, i) => {
            const x = s.x * this.BOX, y = s.y * this.BOX;
            ctx.fillStyle = i === 0 ? State.myClr : (i % 2 === 0 ? '#e0e0e0' : '#c5c5c5');
            this.rr(ctx, x + 2, y + 2, this.BOX - 4, this.BOX - 4, i === 0 ? 7 : 4);
            if(i === 0) {
                ctx.fillStyle = '#fff'; let ex1, ey1, ex2, ey2;
                if(this.sDir === 'RIGHT') { ex1 = x + 13; ey1 = y + 5; ex2 = x + 13; ey2 = y + 12; } else if(this.sDir === 'LEFT') { ex1 = x + 4; ey1 = y + 5; ex2 = x + 4; ey2 = y + 12; } else if(this.sDir === 'UP') { ex1 = x + 5; ey1 = y + 4; ex2 = x + 12; ey2 = y + 4; } else { ex1 = x + 5; ey1 = y + 13; ex2 = x + 12; ey2 = y + 13; }
                ctx.beginPath(); ctx.arc(ex1, ey1, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(ex2, ey2, 2.5, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(ex1, ey1, 1.2, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(ex2, ey2, 1.2, 0, Math.PI * 2); ctx.fill();
            }
        });
    },
    rr: function(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); c.fill(); },
    drawSnakeIdle: function() { const cvs = document.getElementById('sc'); const ctx = cvs.getContext('2d', { alpha: false }); ctx.fillStyle = '#0d1b2a'; ctx.fillRect(0, 0, 300, 300); },
    updSScore: function(r, v) { document.getElementById(r === 'Princesa' ? 's-p' : 's-t').innerText = v; }
};