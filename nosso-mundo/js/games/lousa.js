// ════════ LOUSA MÁGICA (Desenho em Tempo Real) ════════
const Lousa = {
    ctx: null, cvs: null,
    drawing: false, color: '#ff4d6d',
    lastX: 0, lastY: 0,

    init: function() {
        this.cvs = document.getElementById('lousa-cvs');
        this.ctx = this.cvs.getContext('2d');
        
        // Deixa a linha com pontas redondas e suaves
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.lineWidth = 4;
        
        // Inicia com a cor do próprio jogador (Rosa ou Verde)
        this.setColor(State.myClr || '#ff4d6d');

        // Pinta o fundo de branco para evitar traços fantasma
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(0, 0, this.cvs.width, this.cvs.height);

        // Eventos unificados para Toque (Celular) e Mouse (PC)
        this.cvs.addEventListener('pointerdown', this.startDraw.bind(this));
        this.cvs.addEventListener('pointermove', this.draw.bind(this));
        this.cvs.addEventListener('pointerup', this.stopDraw.bind(this));
        this.cvs.addEventListener('pointerout', this.stopDraw.bind(this));
    },

    setColor: function(c) {
        this.color = c;
        // Se for a borracha (branco), aumenta a espessura para apagar mais fácil
        this.ctx.lineWidth = (c === '#ffffff') ? 20 : 4;
        
        // Atualiza UI dos botões
        document.querySelectorAll('.lcolor').forEach(btn => btn.classList.remove('sel'));
        const btnArray = Array.from(document.querySelectorAll('.lcolor'));
        const btn = btnArray.find(b => b.style.backgroundColor.replace(/\s/g, '') === c || (c==='#ffffff' && b.innerText==='🧽'));
        if(btn) btn.classList.add('sel');
    },

    // Calcula a posição exata do dedo/mouse dentro do Canvas
    getPos: function(e) {
        const rect = this.cvs.getBoundingClientRect();
        const scaleX = this.cvs.width / rect.width;
        const scaleY = this.cvs.height / rect.height;
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY
        };
    },

    startDraw: function(e) {
        this.drawing = true;
        const pos = this.getPos(e);
        this.lastX = pos.x;
        this.lastY = pos.y;
        
        // Desenha um ponto isolado se a pessoa só der um toque (sem arrastar)
        this.ctx.beginPath();
        this.ctx.fillStyle = this.color;
        this.ctx.arc(this.lastX, this.lastY, this.ctx.lineWidth / 2, 0, Math.PI * 2);
        this.ctx.fill();

        // Envia o ponto para a outra pessoa
        if(State.isConn) State.send({ t: 'lousa-dot', x: this.lastX, y: this.lastY, c: this.color, w: this.ctx.lineWidth });
    },

    draw: function(e) {
        if(!this.drawing) return;
        const pos = this.getPos(e);
        
        // Desenha a linha na minha tela
        this.ctx.beginPath();
        this.ctx.strokeStyle = this.color;
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(pos.x, pos.y);
        this.ctx.stroke();

        // Envia o vetor da linha em tempo real
        if(State.isConn) {
            State.send({ t: 'lousa-line', x0: this.lastX, y0: this.lastY, x1: pos.x, y1: pos.y, c: this.color, w: this.ctx.lineWidth });
        }

        this.lastX = pos.x;
        this.lastY = pos.y;
    },

    stopDraw: function() {
        this.drawing = false;
    },

    // ── RECEBENDO DADOS DO AMOR ──
    remoteLine: function(d) {
        this.ctx.beginPath();
        this.ctx.strokeStyle = d.c;
        this.ctx.lineWidth = d.w;
        this.ctx.moveTo(d.x0, d.y0);
        this.ctx.lineTo(d.x1, d.y1);
        this.ctx.stroke();
        
        // Restaura a minha cor atual para o outro traço não atrapalhar o meu pincel
        this.ctx.lineWidth = (this.color === '#ffffff') ? 20 : 4;
    },

    remoteDot: function(d) {
        this.ctx.beginPath();
        this.ctx.fillStyle = d.c;
        this.ctx.arc(d.x, d.y, d.w / 2, 0, Math.PI * 2);
        this.ctx.fill();
    },

    clear: function(sendRemote) {
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(0, 0, this.cvs.width, this.cvs.height);
        
        if(sendRemote && State.isConn) State.send({ t: 'lousa-clear' });
    }
};