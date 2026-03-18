// ===== CONFIGURAÇÕES =====
const canvas = document.getElementById('jogo');
const ctx = canvas.getContext('2d');
const pontosEl = document.getElementById('pontos');
const vidasContainer = document.getElementById('vidasDisplay');
const contadorItensEl = document.getElementById('contadorItens');
const barraCarga = document.getElementById('barraCarga');

const GRAVIDADE = 0.5;
const FORCA_PULO_MIN = -8;
const FORCA_PULO_MAX = -14;
const TEMPO_CARGA_MAX = 40;
const CHAO_Y = 330;
const LARGURA_NANA = 50;
const ALTURA_NANA = 50;

// ===== ESTADO DO JOGO =====
let pontos = 0;
let velocidade = 3.0;
let vidas = 5;
let gameOver = false;
let frameAtual = 0;
let invulneravel = 0;

let segurandoPulo = false;
let tempoCarga = 0;
let podePular = true;

let contadorItens = 0;
const ITENS_PARA_VIDA = 3;

let nana = {
    x: 150,
    y: CHAO_Y - ALTURA_NANA,
    vy: 0,
    width: LARGURA_NANA,
    height: ALTURA_NANA,
    pulando: false
};

let objetos = [];
let offsetFundo = 0;
let particulas = [];

// ===== FUNÇÕES DE CONTROLE =====
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        if (!gameOver && !segurandoPulo && podePular && nana.y >= CHAO_Y - nana.height - 2) {
            segurandoPulo = true;
            tempoCarga = 0;
        }
    }
});

document.addEventListener('keyup', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        if (segurandoPulo) {
            executarPulo();
        }
    }
});

canvas.addEventListener('mousedown', () => {
    if (!gameOver && !segurandoPulo && podePular && nana.y >= CHAO_Y - nana.height - 2) {
        segurandoPulo = true;
        tempoCarga = 0;
    }
});

canvas.addEventListener('mouseup', () => {
    if (segurandoPulo) {
        executarPulo();
    }
});

canvas.addEventListener('mouseleave', () => {
    if (segurandoPulo) {
        executarPulo();
    }
});

// ===== FUNÇÕES DO JOGO =====
function executarPulo() {
    if (!podePular) return;
    
    const progresso = Math.min(tempoCarga / TEMPO_CARGA_MAX, 1);
    const forcaPulo = FORCA_PULO_MIN + (FORCA_PULO_MAX - FORCA_PULO_MIN) * progresso;
    
    nana.vy = forcaPulo;
    nana.pulando = true;
    podePular = false;
    segurandoPulo = false;

    const numParticulas = 8 + Math.floor(progresso * 12);
    for (let i = 0; i < numParticulas; i++) {
        particulas.push({
            x: nana.x + nana.width/2,
            y: CHAO_Y,
            vx: (Math.random() - 0.5) * 4 * (1 + progresso),
            vy: -Math.random() * 5 * (1 + progresso) - 1,
            vida: 0.8 + Math.random() * 0.5,
            tamanho: 4 + Math.random() * 8,
            cor: i % 2 === 0 ? '#9ccc7c' : '#b5926a'
        });
    }

    for (let i = 0; i < 3; i++) {
        particulas.push({
            x: nana.x + nana.width/2,
            y: nana.y + nana.height,
            vx: (Math.random() - 0.5) * 2,
            vy: -1 - Math.random() * 3,
            vida: 0.5,
            tamanho: 10 * progresso,
            cor: `rgba(255, 255, 100, ${progresso})`
        });
    }
}

function atualizarVidasDisplay() {
    const ossos = vidasContainer.children;
    for (let i = 0; i < ossos.length; i++) {
        if (i < vidas) {
            ossos[i].classList.remove('perdido');
        } else {
            ossos[i].classList.add('perdido');
        }
    }
}

function ganharVida() {
    if (vidas < 5) {
        vidas++;
        atualizarVidasDisplay();
        
        for (let i = 0; i < 20; i++) {
            particulas.push({
                x: nana.x + nana.width/2,
                y: nana.y,
                vx: (Math.random() - 0.5) * 8,
                vy: -Math.random() * 8 - 2,
                vida: 1,
                tamanho: 6,
                cor: '#ffd966'
            });
        }
    }
}

function perderVida() {
    if (invulneravel > 0 || gameOver) return;
    
    vidas--;
    invulneravel = 60;
    atualizarVidasDisplay();

    for (let i = 0; i < 15; i++) {
        particulas.push({
            x: nana.x + nana.width/2,
            y: nana.y + nana.height/2,
            vx: (Math.random() - 0.5) * 8,
            vy: (Math.random() - 0.5) * 8 - 2,
            vida: 0.9,
            tamanho: 6,
            cor: '#ffaaaa'
        });
    }

    if (vidas <= 0) {
        gameOver = true;
    }
}

function resetarJogo() {
    pontos = 0;
    velocidade = 3.0;
    vidas = 5;
    contadorItens = 0;
    gameOver = false;
    invulneravel = 0;
    segurandoPulo = false;
    tempoCarga = 0;
    podePular = true;
    objetos = [];
    particulas = [];
    nana.y = CHAO_Y - nana.height;
    nana.vy = 0;
    nana.pulando = false;
    pontosEl.innerText = '0';
    contadorItensEl.innerText = '0';
    barraCarga.style.width = '0%';
    atualizarVidasDisplay();
}

function gerarObjeto() {
    const rand = Math.random();
    let tipo;
    
    if (rand < 0.4) {
        tipo = 'bola';
    } else if (rand < 0.7) {
        tipo = 'petisco';
    } else {
        tipo = 'arbusto';
    }

    objetos.push({
        x: canvas.width,
        y: CHAO_Y - (tipo === 'arbusto' ? 35 : 25),
        width: tipo === 'bola' ? 24 : (tipo === 'petisco' ? 22 : 40),
        height: tipo === 'bola' ? 24 : (tipo === 'petisco' ? 22 : 30),
        tipo: tipo,
        coletado: false,
        brilho: Math.random() * Math.PI * 2
    });
}

// ===== LOOP PRINCIPAL =====
function atualizar() {
    if (gameOver) return;

    // Atualizar carga do pulo
    if (segurandoPulo) {
        tempoCarga = Math.min(tempoCarga + 1, TEMPO_CARGA_MAX);
        const progresso = (tempoCarga / TEMPO_CARGA_MAX) * 100;
        barraCarga.style.width = progresso + '%';
    } else {
        barraCarga.style.width = '0%';
    }

    // Diminuir invulnerabilidade
    if (invulneravel > 0) {
        invulneravel--;
    }

    // Liberar pulo quando no chão
    if (nana.y >= CHAO_Y - nana.height - 2 && nana.vy >= -0.5) {
        podePular = true;
    }

    // Velocidade progressiva
    velocidade = 3.0 + Math.floor(pontos / 80) * 0.4;

    // Física da Nanã
    nana.vy += GRAVIDADE;
    nana.y += nana.vy;

    if (nana.y > CHAO_Y - nana.height) {
        nana.y = CHAO_Y - nana.height;
        nana.vy = 0;
        nana.pulando = false;
    }

    // Mover objetos e detectar colisão
    for (let i = objetos.length - 1; i >= 0; i--) {
        const obj = objetos[i];
        obj.x -= velocidade;
        obj.brilho += 0.07;

        if (!obj.coletado &&
            nana.x < obj.x + obj.width &&
            nana.x + nana.width > obj.x &&
            nana.y < obj.y + obj.height &&
            nana.y + nana.height > obj.y) {

            if (obj.tipo === 'arbusto') {
                perderVida();
                pontos = Math.max(0, pontos - 30);
                pontosEl.innerText = pontos;
                obj.coletado = true;
                
                setTimeout(() => {
                    objetos.splice(i, 1);
                }, 0);
                
            } else {
                obj.coletado = true;

                if (obj.tipo === 'bola') {
                    pontos += 10;
                    for (let p = 0; p < 8; p++) {
                        particulas.push({
                            x: obj.x + obj.width/2,
                            y: obj.y + obj.height/2,
                            vx: (Math.random() - 0.5) * 6,
                            vy: (Math.random() - 0.5) * 6 - 1,
                            vida: 0.7,
                            tamanho: 6,
                            cor: '#aaccff'
                        });
                    }
                } else {
                    pontos += 20;
                    for (let p = 0; p < 10; p++) {
                        particulas.push({
                            x: obj.x + obj.width/2,
                            y: obj.y + obj.height/2,
                            vx: (Math.random() - 0.5) * 7,
                            vy: (Math.random() - 0.5) * 7 - 2,
                            vida: 0.8,
                            tamanho: 5,
                            cor: '#ffb47b'
                        });
                    }
                }

                contadorItens++;
                contadorItensEl.innerText = contadorItens % ITENS_PARA_VIDA;
                
                if (contadorItens % ITENS_PARA_VIDA === 0) {
                    ganharVida();
                }

                pontosEl.innerText = pontos;

                setTimeout(() => {
                    objetos.splice(i, 1);
                }, 0);
            }
        }

        if (obj.x + obj.width < 0) {
            objetos.splice(i, 1);
        }
    }

    // Gerar novos objetos
    if (frameAtual % 45 === 0 && Math.random() < 0.7) {
        gerarObjeto();
    }

    // Atualizar partículas
    for (let i = particulas.length - 1; i >= 0; i--) {
        const p = particulas[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.1;
        p.vida -= 0.015;
        if (p.vida <= 0 || p.y > canvas.height) {
            particulas.splice(i, 1);
        }
    }

    offsetFundo = (offsetFundo - velocidade * 0.4) % canvas.width;
    frameAtual++;
}

function desenhar() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Fundo gradiente
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#8ec5e8');
    grad.addColorStop(0.7, '#d8ecfa');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Nuvens
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    for (let i = 0; i < 4; i++) {
        let nx = (i * 280 + offsetFundo * 0.3) % (canvas.width + 300) - 150;
        ctx.beginPath();
        ctx.arc(nx, 70, 35, 0, Math.PI*2);
        ctx.arc(nx + 45, 50, 30, 0, Math.PI*2);
        ctx.arc(nx - 25, 50, 25, 0, Math.PI*2);
        ctx.fill();
    }

    // Casas com parallax
    ctx.fillStyle = '#b88d6b';
    ctx.fillRect(620 + offsetFundo * 0.7, 230, 110, 90);
    ctx.fillStyle = '#a06d44';
    ctx.fillRect(645 + offsetFundo * 0.7, 190, 55, 40);
    ctx.fillStyle = '#e8c394';
    ctx.fillRect(655 + offsetFundo * 0.7, 270, 20, 25);

    ctx.fillStyle = '#9d7a5c';
    ctx.fillRect(300 + offsetFundo * 0.3, 260, 70, 60);
    ctx.fillStyle = '#7b5b40';
    ctx.fillRect(315 + offsetFundo * 0.3, 235, 35, 25);

    // Grama
    ctx.fillStyle = '#7cb57c';
    ctx.fillRect(0, CHAO_Y, canvas.width, 18);
    ctx.fillStyle = '#5e964e';
    ctx.fillRect(0, CHAO_Y + 15, canvas.width, 25);

    // Desenhar objetos (bolas, petiscos, arbustos)
    for (let obj of objetos) {
        if (obj.coletado) continue;

        // Sombra
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.ellipse(obj.x + obj.width/2, obj.y + obj.height + 6, obj.width/2, 5, 0, 0, Math.PI*2);
        ctx.fill();

        if (obj.tipo === 'arbusto') {
            ctx.shadowColor = '#2d4a1e';
            ctx.shadowBlur = 8;
            
            ctx.fillStyle = '#3f7920';
            ctx.beginPath();
            ctx.ellipse(obj.x + 10, obj.y + 10, 12, 15, 0, 0, Math.PI*2);
            ctx.fill();
            
            ctx.fillStyle = '#4f9230';
            ctx.beginPath();
            ctx.ellipse(obj.x + 25, obj.y + 8, 14, 16, 0.2, 0, Math.PI*2);
            ctx.fill();
            
            ctx.fillStyle = '#2d6515';
            ctx.beginPath();
            ctx.ellipse(obj.x + 18, obj.y + 20, 13, 12, -0.1, 0, Math.PI*2);
            ctx.fill();
            
            ctx.fillStyle = '#5aa341';
            ctx.beginPath();
            ctx.ellipse(obj.x + 30, obj.y + 18, 10, 14, 0.3, 0, Math.PI*2);
            ctx.fill();

            ctx.fillStyle = '#cc5555';
            ctx.shadowColor = '#440000';
            ctx.beginPath();
            ctx.arc(obj.x + 15, obj.y + 8, 4, 0, Math.PI*2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(obj.x + 28, obj.y + 22, 3, 0, Math.PI*2);
            ctx.fill();
            
            ctx.shadowBlur = 0;
            ctx.shadowColor = 'transparent';
            
        } else if (obj.tipo === 'bola') {
            const grad = ctx.createRadialGradient(obj.x+4, obj.y+4, 2, obj.x+12, obj.y+12, 18);
            grad.addColorStop(0, '#cce5ff');
            grad.addColorStop(1, '#3d70b0');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(obj.x + obj.width/2, obj.y + obj.height/2, obj.width/2, 0, Math.PI*2);
            ctx.fill();

            ctx.fillStyle = `rgba(255, 255, 220, ${0.4 + Math.sin(obj.brilho) * 0.2})`;
            ctx.beginPath();
            ctx.arc(obj.x + obj.width/2 - 3, obj.y + obj.height/2 - 4, 5, 0, Math.PI*2);
            ctx.fill();
            
        } else {
            const grad = ctx.createRadialGradient(obj.x+3, obj.y+3, 2, obj.x+11, obj.y+11, 16);
            grad.addColorStop(0, '#ffe3b5');
            grad.addColorStop(1, '#b85e2a');
            ctx.fillStyle = grad;
            ctx.beginPath();
            roundRect(ctx, obj.x, obj.y, obj.width, obj.height, 6);
            ctx.fill();

            ctx.fillStyle = `rgba(255, 255, 220, ${0.4 + Math.sin(obj.brilho) * 0.2})`;
            ctx.beginPath();
            ctx.arc(obj.x + obj.width/2 - 2, obj.y + obj.height/2 - 3, 4, 0, Math.PI*2);
            ctx.fill();
        }
    }

    // Desenhar Nanã (efeito de invulnerabilidade)
    if (invulneravel > 0 && Math.floor(invulneravel / 5) % 2 === 0) {
        ctx.globalAlpha = 0.5;
    }

    // Sombra da Nanã
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath();
    ctx.ellipse(nana.x + nana.width/2, nana.y + nana.height + 12, nana.width/2, 8, 0, 0, Math.PI*2);
    ctx.fill();

    // Corpo da Nanã
    ctx.fillStyle = nana.pulando ? '#e3a56b' : '#e8b87e';
    ctx.beginPath();
    roundRect(ctx, nana.x, nana.y, nana.width, nana.height, 18);
    ctx.fill();

    // Orelhas
    ctx.fillStyle = '#b57846';
    ctx.beginPath();
    ctx.ellipse(nana.x + 12, nana.y - 6, 9, 14, -0.1, 0, Math.PI*2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(nana.x + nana.width - 12, nana.y - 6, 9, 14, 0.1, 0, Math.PI*2);
    ctx.fill();

    // Olhos
    ctx.fillStyle = '#2c1e12';
    ctx.beginPath();
    ctx.arc(nana.x + 16, nana.y + 20, 4, 0, Math.PI*2);
    ctx.arc(nana.x + nana.width - 16, nana.y + 20, 4, 0, Math.PI*2);
    ctx.fill();

    // Brilho nos olhos
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(nana.x + 14, nana.y + 18, 1.5, 0, Math.PI*2);
    ctx.arc(nana.x + nana.width - 18, nana.y + 18, 1.5, 0, Math.PI*2);
    ctx.fill();

    // Nariz
    ctx.fillStyle = '#3a281c';
    ctx.beginPath();
    ctx.arc(nana.x + nana.width/2, nana.y + 32, 5, 0, Math.PI*2);
    ctx.fill();

    // Língua (quando pulando)
    if (nana.pulando) {
        ctx.fillStyle = '#ff8a7a';
        ctx.beginPath();
        ctx.arc(nana.x + nana.width/2, nana.y + 40, 4, 0.1, Math.PI - 0.1);
        ctx.fill();
    }

    ctx.globalAlpha = 1.0;

    // Partículas
    for (let p of particulas) {
        ctx.globalAlpha = p.vida;
        ctx.fillStyle = p.cor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tamanho * p.vida, 0, Math.PI*2);
        ctx.fill();
    }
    ctx.globalAlpha = 1.0;

    // Game Over
    if (gameOver) {
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#fff0ce';
        ctx.font = 'bold 42px "Segoe UI", cursive';
        ctx.shadowColor = '#7b4f2e';
        ctx.shadowBlur = 15;
        ctx.fillText('GAME OVER', 200, 200);
        ctx.font = '22px sans-serif';
        ctx.fillText('clique ou espaço para continuar', 220, 280);
        ctx.shadowBlur = 0;
    }

    // Indicador de carga
    if (segurandoPulo) {
        const progresso = tempoCarga / TEMPO_CARGA_MAX;
        ctx.fillStyle = `rgba(255, 255, 100, ${progresso * 0.3})`;
        ctx.beginPath();
        ctx.arc(nana.x + nana.width/2, nana.y + nana.height + 20, 20 * progresso, 0, Math.PI*2);
        ctx.fill();
    }
}

// Função auxiliar para retângulos arredondados
function roundRect(ctx, x, y, w, h, r) {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

// Loop do jogo
function loopJogo() {
    atualizar();
    desenhar();
    requestAnimationFrame(loopJogo);
}

// Inicialização
atualizarVidasDisplay();
loopJogo();