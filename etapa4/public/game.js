// game.js - Versão com Pontuação Decremental

$(document).ready(function() {
    
    // --- 1. PREPARAÇÃO DO CANVAS E VARIÁVEIS DO JOGO ---

    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');

    let ballRadius = 10;
    let x, y, dx, dy;

    let paddleHeight = 10;
    let paddleWidth = 100;
    let paddleX;

    let rightPressed = false;
    let leftPressed = false;

    let brickRowCount = 3;
    let brickColumnCount = 8;
    let brickWidth = 75;
    let brickHeight = 20;
    let brickPadding = 10;
    let brickOffsetTop = 30;
    let brickOffsetLeft = 30;
    let bricks = [];
    
    // --- MUDANÇAS NA LÓGICA DE PONTUAÇÃO E ESTADO ---
    let score; // A pontuação (rebatidas restantes)
    let bricksLeft; // Contador para saber quando o jogo é vencido
    let gameInterval;

    // --- 2. FUNÇÕES DE DESENHO (Permanecem as mesmas) ---
    // drawBall(), drawPaddle(), drawBricks() não precisam de alteração.

    function drawBall() {
        ctx.beginPath();
        ctx.arc(x, y, ballRadius, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.closePath();
    }

    function drawPaddle() {
        ctx.beginPath();
        ctx.rect(paddleX, canvas.height - paddleHeight, paddleWidth, paddleHeight);
        ctx.fillStyle = "#27ae60";
        ctx.fill();
        ctx.closePath();
    }

    function drawBricks() {
        for (let c = 0; c < brickColumnCount; c++) {
            for (let r = 0; r < brickRowCount; r++) {
                if (bricks[c][r].status === 1) {
                    let brickX = (c * (brickWidth + brickPadding)) + brickOffsetLeft;
                    let brickY = (r * (brickHeight + brickPadding)) + brickOffsetTop;
                    bricks[c][r].x = brickX;
                    bricks[c][r].y = brickY;
                    ctx.beginPath();
                    ctx.rect(brickX, brickY, brickWidth, brickHeight);
                    ctx.fillStyle = "#c0392b";
                    ctx.fill();
                    ctx.closePath();
                }
            }
        }
    }

    // --- 3. FUNÇÕES DE LÓGICA E CONTROLE (Com alterações) ---

    function collisionDetection() {
        for (let c = 0; c < brickColumnCount; c++) {
            for (let r = 0; r < brickRowCount; r++) {
                let b = bricks[c][r];
                if (b.status === 1) {
                    if (x > b.x && x < b.x + brickWidth && y > b.y && y < b.y + brickHeight) {
                        dy = -dy;
                        b.status = 0;
                        
                        // --- NOVA LÓGICA DE VITÓRIA ---
                        bricksLeft--;
                        if (bricksLeft <= 0) {
                            // O "return" aqui impede que o jogo continue por mais um frame
                            return gameOver("Você venceu!", true); 
                        }
                    }
                }
            }
        }
    }
    
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawBricks();
        drawBall();
        drawPaddle();
        collisionDetection();

        if (x + dx > canvas.width - ballRadius || x + dx < ballRadius) {
            dx = -dx;
        }

        if (y + dy < ballRadius) {
            dy = -dy;
        } 
        else if (y + dy > canvas.height - ballRadius) {
            if (x > paddleX && x < paddleX + paddleWidth) {
                dy = -dy;
                
                // --- LÓGICA DE PONTUAÇÃO ---
                score++; // Incrementa a pontuação a cada rebatida
                $('#scoreValue').text(score);

                // --- NOVA CONDIÇÃO DE GAME OVER ---
                if (score <= 0) {
                    return gameOver("Sem mais rebatidas!");
                }
            } else {
                // --- CONDIÇÃO DE GAME OVER (Bolinha caiu) ---
                return gameOver("Você perdeu a bolinha!");
            }
        }

        if (rightPressed && paddleX < canvas.width - paddleWidth) {
            paddleX += 7;
        } else if (leftPressed && paddleX > 0) {
            paddleX -= 7;
        }

        x += dx;
        y += dy;
    }

    // --- 4. FUNÇÕES DE GERENCIAMENTO DE ESTADO (Com alterações) ---

    function startGame() {
        resetGame();
        // Limpa o gameInterval anterior para evitar múltiplos loops
        if(gameInterval) clearInterval(gameInterval);
        
        gameInterval = setInterval(draw, 10);
        $('#btnStart').text('Reiniciar Jogo');
        $('#gameOverScreen').addClass('hidden');
    }

    // A função gameOver agora aceita uma mensagem e um status de vitória
    function gameOver(message, isVictory = false) {
        clearInterval(gameInterval);
        
        if (isVictory) {
            $('#gameOverScreen h2').text('Você Venceu!');
        } else {
            $('#gameOverScreen h2').text('Fim de Jogo!');
        }
        
        console.log("Fim de jogo:", message);
        $('#finalScore').text(score);
        $('#hiddenScore').val(score);
        $('#gameOverScreen').removeClass('hidden');
    }
    
    function resetGame() {
        x = canvas.width / 2;
        y = canvas.height - 30;
        dx = 4;
        dy = -4;
        paddleX = (canvas.width - paddleWidth) / 2;
        
        // --- INICIALIZAÇÃO DA NOVA LÓGICA DE PONTOS E VITÓRIA ---
        score = 10000;
        bricksLeft = brickRowCount * brickColumnCount;
        $('#scoreValue').text(score);
        
        bricks = [];
        for (let c = 0; c < brickColumnCount; c++) {
            bricks[c] = [];
            for (let r = 0; r < brickRowCount; r++) {
                bricks[c][r] = { x: 0, y: 0, status: 1 };
            }
        }
    }


    // --- 5. EVENT LISTENERS (Permanecem os mesmos) ---

    function handleKeyDown(e) {
        if (e.key === "Right" || e.key === "ArrowRight") rightPressed = true;
        else if (e.key === "Left" || e.key === "ArrowLeft") leftPressed = true;
    }

    document.addEventListener("keydown", handleKeyDown, false);

    function handleKeyUp(e) {
        if (e.key === "Right" || e.key === "ArrowRight") rightPressed = false;
        else if (e.key === "Left" || e.key === "ArrowLeft") leftPressed = false;
    }

    document.addEventListener("keyup", handleKeyUp, false);

    $('#btnStart').on('click', startGame);
    // $('#btnPause').on('click', pauseGame); // Funcionalidade de pause pode ser adicionada no futuro

    $('#scoreForm').on('submit', function(event) {
        event.preventDefault();
        const playerName = $('#playerName').val();
        alert(`Pontuação de ${playerName} (${score} rebatidas restantes) será enviada para o servidor!`);
    });
    
    // Mostra uma mensagem inicial antes do jogo começar
    function showInitialMessage() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.font = "30px Arial";
        ctx.fillStyle = "white";
        ctx.textAlign = "center";
        ctx.fillText("Pressione 'Iniciar Jogo' para começar", canvas.width/2, canvas.height/2);
    }
    showInitialMessage();

});