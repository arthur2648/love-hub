/* ════════ GLOBALS (Estado Geral do App) ════════ */
const State = {
    peer: null, conn: null, role: null, sym: null, myClr: null, isConn: false,
    curTab: 'chat', curGame: '', unread: 0, typTO: null,
    stats: { msgs: 0, reacts: 0, snakeBest: 0, velha: 0, mem: 0, quiz: 0 },
    tot: { p: 0, t: 0 },
    selMood: null,
    
    // Função unificada para enviar dados ao outro celular
    send: function(d) {
        if(this.conn && this.isConn) {
            this.conn.send(d);
        }
    },
    
    // Pega o horário atual para as mensagens e histórico
    now: function() {
        return new Date().toLocaleTimeString('pt-br', {hour: '2-digit', minute: '2-digit'});
    }
};