// =============================
// OBTENER CANVAS Y CONTEXTO
// =============================

// Selecciona el canvas del HTML
var c = document.getElementById("myArkanoid");

// Obtiene el contexto 2D para poder dibujar
var ctx = c.getContext("2d");


// =============================
// VARIABLES DE LA PELOTA
// =============================

// Radio de la pelota
var radius = 10;

// Posición inicial de la pelota
var puntox = c.width / 2;
var puntoy = c.height - 10;

// Velocidad en eje X y eje Y
var dx = 2;
var dy = -2;


// =============================
// VARIABLES DEL PADDLE
// =============================

// Posición del paddle
var paddleX = c.width / 2;
var paddleY = c.height - 20;

// Tamaño del paddle
var paddleW = 60;
var paddleH = 12;

// Variables de control de movimiento
var rightMove = false;
var leftMove = false;


// =============================
// VARIABLES DE LOS BLOQUES
// =============================

// Número de filas y columnas
var brickRows = 3;
var brickColumns = 5;

// Tamaño de cada bloque
var brickWidth = 60;
var brickHeight = 20;

// Espaciado y posición inicial de bloques
var brickPadding = 12;
var brickOffsetTop = 30;
var brickOffsetLeft = 100;

// Arreglo bidimensional que almacena los bloques
var bricks = [];

// Crear la matriz de bloques
for (let i = 0; i < brickColumns; i++) {
    bricks[i] = [];
    for (let j = 0; j < brickRows; j++) {
        bricks[i][j] = { x: 0, y: 0, drawBrick: true };
    }
}


// =============================
// VARIABLES DE JUEGO
// =============================

var score = 0;  // Puntaje
var lives = 3;  // Vidas


// =============================
// EVENTOS DEL JUGADOR
// =============================

// Detecta teclas presionadas
document.addEventListener("keydown", keyDownHandler, false);

// Detecta cuando se suelta una tecla
document.addEventListener("keyup", keyUpHandler, false);

// Detecta movimiento del mouse
document.addEventListener("mousemove", mouseMoveHandler, false);


// =============================
// CONTROL DE TECLADO
// =============================

// Activa movimiento izquierda/derecha
function keyDownHandler(e) {
    if (e.keyCode == 37) leftMove = true;
    else if (e.keyCode == 39) rightMove = true;
}

// Desactiva movimiento cuando se suelta la tecla
function keyUpHandler(e) {
    if (e.keyCode == 37) leftMove = false;
    else if (e.keyCode == 39) rightMove = false;
}


// =============================
// CONTROL CON MOUSE
// =============================

// Mueve el paddle según la posición del mouse
function mouseMoveHandler(e) {
    var mouseRelativeX = e.clientX - c.offsetLeft;

    if (mouseRelativeX > 0 && mouseRelativeX < c.width) {
        paddleX = mouseRelativeX - paddleW / 2;
    }
}


// =============================
// DIBUJAR PELOTA
// =============================

function drawBall() {
    ctx.beginPath();
    ctx.arc(puntox, puntoy, radius, 0, Math.PI * 2);
    ctx.fillStyle = "#0066cc";
    ctx.fill();
    ctx.closePath();
}


// =============================
// DIBUJAR PADDLE
// =============================

function drawPaddle() {
    ctx.beginPath();
    ctx.rect(paddleX, paddleY, paddleW, paddleH);
    ctx.fillStyle = "#ff3300";
    ctx.fill();
    ctx.closePath();
}


// =============================
// DIBUJAR BLOQUES
// =============================

function drawBricks() {
    for (let i = 0; i < brickColumns; i++) {
        for (let j = 0; j < brickRows; j++) {

            if (bricks[i][j].drawBrick) {

                // Calcular posición del bloque
                var bx = (i * (brickWidth + brickPadding)) + brickOffsetLeft;
                var by = (j * (brickHeight + brickPadding)) + brickOffsetTop;

                bricks[i][j].x = bx;
                bricks[i][j].y = by;

                // Dibujar bloque
                ctx.beginPath();
                ctx.rect(bx, by, brickWidth, brickHeight);
                ctx.fillStyle = "#ff3300";
                ctx.fill();
                ctx.closePath();
            }
        }
    }
}


// =============================
// DETECCIÓN DE COLISIONES CON BLOQUES
// =============================

function detectHits() {
    for (let i = 0; i < brickColumns; i++) {
        for (let j = 0; j < brickRows; j++) {

            var brick = bricks[i][j];

            if (brick.drawBrick) {

                // Verifica si la pelota está dentro del bloque
                if (
                    puntox > brick.x &&
                    puntox < brick.x + brickWidth &&
                    puntoy > brick.y &&
                    puntoy < brick.y + brickHeight
                ) {
                    dy = -dy;              // Cambia dirección
                    brick.drawBrick = false; // Destruye bloque
                    score++;               // Suma punto

                    // Si destruye todos los bloques gana
                    if (score == brickColumns * brickRows) {
                        alert("Eres el mejor.");
                        document.location.reload();
                    }
                }
            }
        }
    }
}


// =============================
// MOSTRAR SCORE Y VIDAS
// =============================

function drawScore() {
    ctx.font = "18px Arial";
    ctx.fillStyle = "#0033cc";
    ctx.fillText("Score: " + score, 10, 20);
}

function drawLives() {
    ctx.font = "18px Arial";
    ctx.fillStyle = "#0033cc";
    ctx.fillText("Lives: " + lives, c.width - 100, 20);
}


// =============================
// FUNCIÓN PRINCIPAL DEL JUEGO
// =============================

function draw() {

    // Limpia la pantalla en cada frame
    ctx.clearRect(0, 0, c.width, c.height);

    // Dibuja todos los elementos
    drawPaddle();
    drawBall();
    drawBricks();
    detectHits();
    drawScore();
    drawLives();

    // Rebote en paredes laterales
    if (puntox + dx > c.width - radius || puntox + dx < radius) {
        dx = -dx;
    }

    // Rebote en parte superior
    if (puntoy + dy < radius) {
        dy = -dy;
    }

    // Parte inferior (zona de pérdida)
    else if (puntoy + dy > c.height - radius) {

        // Rebote si golpea el paddle
        if (puntox > paddleX && puntox < paddleX + paddleW && puntoy + radius >= paddleY && dy > 0) {
            dy = -dy;
            dx += 1;
            dy -= 1;
            if(puntox < paddleX + paddleW / 2){
                dx = -Math.abs(dx);
            }else {
                dx = Math.abs(dx);
            }
        } 
        else {
            lives--;

            // Game over si no hay vidas
            if (lives < 1) {
                gameOver();
                return;
            } 
            else {
                // Reinicia posición
                puntox = c.width / 2;
                puntoy = c.height - 30;
                dx = 2;
                dy = -2;
                paddleX = (c.width - paddleW) / 2;
            }
        }
    }

    // Movimiento del paddle
    if (leftMove && paddleX > 0) paddleX -= 8;
    if (rightMove && paddleX < (c.width - paddleW)) paddleX += 8;

    // Actualiza posición de la pelota
    puntox += dx;
    puntoy += dy;

    // Llama al siguiente frame
    requestAnimationFrame(draw);
}


// =============================
// GAME OVER
// =============================

function gameOver() {
    document.getElementById("myArkanoidGameOver").style.display = "block";
}


// Inicia el juego
draw();
