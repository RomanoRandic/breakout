var canvas = document.getElementById("game");
var ctx = canvas.getContext("2d");

const BRICK_ROWS = 5;
const BRICK_COLS = 10;

         
const BRICK_GAP_X = 30;        
const BRICK_GAP_Y = 15;        
const BRICK_COLORS = ["rgb(153,51,0)", "rgb(255,0,0)", "rgb(255,153,204)",
                      "rgb(0,255,0)", "rgb(255,255,153)"];
const BRICK_W = 50;
const BRICK_H = 20;




const PADDLE_W = 80;
const PADDLE_H = 15;
const PADDLE_SPEED = 5;



const BALL_SPEED = 2; 
const MAX_BALL_SPEED =5;
const BALL_SIZE = 10;
const W = canvas.width;
const H =canvas.height;

var state = "start";
var bricks, paddle, ball, score, best;
var leftDown = false; //za micanje lijevo
var rightDown = false; //za micanje desno

score = 0
best = parseInt(localStorage.getItem("best")) || 0




function drawStartScreen (){ // crta poečetni ekran 
    ctx.font = "bold 36px Helvetica";
    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillText("BREAKOUT", canvas.width / 2, canvas.height / 2);

    ctx.font = "italic bold 18px Helvetica";
    ctx.textBaseline = "top";

    ctx.fillText("Press SPACE to begin", canvas.width / 2, canvas.height / 2 +28);
}
//kreiranje brickova 
function createBricks (BRICK_COLORS, BRICK_H, BRICK_W, BRICK_GAP_X, BRICK_GAP_Y,H,W){ 
    var startY = 70;
    var startX = (canvas.width - BRICK_W*10 - BRICK_GAP_X*9) / 2
    bricks = [];
    var cigla = { x: 15, y: 70, w: 30, h: 20, color: "rgb(255,0,0)", alive: true };
    for (var i = 0;i<5;i++){
        var startX = (canvas.width - BRICK_W*10 - BRICK_GAP_X*9) / 2

        for (var j=0; j<10; j++){
            cigla = {x:startX, y:startY,w:BRICK_W, h:BRICK_H ,color: BRICK_COLORS[i], alive:true}
            bricks.push(cigla)
            startX = startX +BRICK_GAP_X + BRICK_W; 
            
        }
        startY = startY + BRICK_GAP_Y + BRICK_H
    }
    return bricks;
}
//3d pomocu rubova 
function threeD (x,y,w,h){
    ctx.lineWidth = 3;

    // svijetli rub: od donjeg lijevog kuta gore, pa desno po vrhu
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.beginPath();
    ctx.moveTo(x, y + h);        // lijevo-dolje  
    ctx.lineTo(x, y);        // lijevo-gore   
    ctx.lineTo(x + w, y);        // desno-gore    
    ctx.stroke();

    // tamni rub: od gornjeg desnog kuta dolje, pa lijevo po dnu
    ctx.strokeStyle = "rgba(0,0,0,0.5)";
    ctx.beginPath();
    ctx.moveTo(x + w, y);        // desno-gore   
    ctx.lineTo(x + w, y + h);        // desno-dolje   
    ctx.lineTo(x, y + h);        // lijevo-dolje  
    ctx.stroke();
}
function drawBricks (bricks){
    for (var k = 0; k < bricks.length; k++) {
        var b = bricks[k];
        if (b.alive){
            ctx.fillStyle = b.color;
            ctx.fillRect(b.x, b.y, b.w, b.h);
            threeD(b.x, b.y, b.w, b.h);
            }
        }
    }


//crta score 
function drawScore (){
    ctx.font=" 16px Helvetica ";
    ctx.fillStyle = "white";
    ctx.textBaseline = "top"

    ctx.textAlign = "left"
    ctx.fillText("Score: " + score, 20, 20)

    ctx.textAlign = "right"
    ctx.fillText("Max: " + best, W - 100, 20)
}

//Crta poruku koristi se za you win i game over
function drawMessage (text){
    ctx.font=" bold 40px Helvetica ";
    ctx.fillStyle = "yellow";
    ctx.textBaseline = "middle"

    ctx.textAlign = "center"
    ctx.fillText(text, W/2, H/2)


}
//napravi objekt paddle 
function createPaddle (){
paddle = {x : canvas.width/2 - PADDLE_W/2, y: H-PADDLE_H - 20, w: PADDLE_W, h:PADDLE_H}};
createPaddle();
function drawPaddle (){
    ctx.fillStyle = "white";
    ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
    threeD(paddle.x, paddle.y, paddle.w, paddle.h);
}
//napravi objekt ball
function createBall(){
    var smjer = Math.random() < 0.5 ? -1 : 1;
    ball = {size: BALL_SIZE, x:paddle.x+paddle.w/2 -BALL_SIZE/2, y: paddle.y -BALL_SIZE, dx:BALL_SPEED*smjer, dy: -BALL_SPEED};

}
//nacrta ball
function drawBall(){
    ctx.fillStyle = "white";
    ctx.fillRect(ball.x, ball.y, ball.size, ball.size);
    threeD(ball.x, ball.y, ball.size, ball.size);
}
createBricks (BRICK_COLORS, BRICK_H, BRICK_W, BRICK_GAP_X, BRICK_GAP_Y, H, W);



//mainloop funckije: crtanje ekrana, pomicanje reketa i loptice, mijenanje smjera i brzine loptice, osvjezavanje rezultata  
                    
function mainLoop(){
    ctx.clearRect(0, 0, W, H);
    if (leftDown && paddle.x>=PADDLE_SPEED){  //pomicanje paddle-a provjera blizine ruba
        paddle.x = paddle.x-PADDLE_SPEED
    }
    if (rightDown && (paddle.x+PADDLE_W+PADDLE_SPEED)<=W){
        paddle.x = paddle.x+PADDLE_SPEED
    }    

    if (state === "game over"){
        drawMessage("GAME OVER");
    }
    if (state === "win"){
        drawMessage("YOU WIN! ")

    }
    if (state=== "play"){
        if (ball.x<=0 ){
            ball.dx = Math.abs(ball.dx)}
        if (ball.x>=W-BALL_SIZE){
            ball.dx = -Math.abs (ball.dx)
        }
        if (ball.y<=0){
            ball.dy = Math.abs(ball.dy)
        }
        if (overlaps(ball.x,ball.y,ball.size,ball.size, paddle.x, paddle.y, paddle.w, paddle.h) && ball.dy > 0){
            ball.dy = -Math.abs(ball.dy)
        }
  
        for (let brick of bricks){
            if (overlaps (ball.x,ball.y,ball.size,ball.size, brick.x, brick.y, brick.w, brick.h) && brick.alive === true ){
                brick.alive = false;
                score++;
                if (score === BRICK_ROWS*BRICK_COLS){
                    state ="win"
                }






                if (score>best){best = score; localStorage.setItem("best",best)}
                var ox = Math.min(ball.x + ball.size, brick.x + brick.w) - Math.max(ball.x, brick.x);
                var oy = Math.min(ball.y + ball.size, brick.y + brick.h) - Math.max(ball.y, brick.y);
                if (Math.abs (ox-oy)<2){   //provjera jeli kut 
                    ball.dx= -ball.dx;
                    ball.dy= -ball.dy;
                    var dxx = ball.dx*1.1;
                    if (Math.abs(dxx) <=MAX_BALL_SPEED){
                        ball.dx *=1.1;
                        ball.dy*=1.1;}
                }
                else if (ox < oy) {
                    ball.dx = -ball.dx;
                } else {
                    ball.dy = -ball.dy;
                }
                break;            }
        }





        if (ball.y>= H){
            state = "game over"
        }

        ball.x += ball.dx; 
        ball.y += ball.dy;
        drawBall();
    }
    
    drawBricks(bricks);
    drawPaddle();
    drawScore();

    if (state ==="start"){
        drawStartScreen()
    }
}


//strelice za pomicanje space, za pokretanej 
document.addEventListener("keydown", function (e) {
    if (e.code === "ArrowLeft") {
        leftDown = true;
        e.preventDefault();      // da se stranica ne pomiče strelicom
    }
    if (e.code === "ArrowRight") {
        rightDown = true;
        e.preventDefault();      // da se stranica ne pomiče strelicom
    }
    if (e.code === "Space" && state === "start") {
        createBall();
        score = 0
        state = "play";
        e.preventDefault();      // start
    }
});


document.addEventListener("keyup", function (e) {
if (e.code === "ArrowLeft") {
        leftDown = false;
        e.preventDefault();      // da se stranica ne pomiče strelicom
    }
    if (e.code === "ArrowRight") {
        rightDown = false;
        e.preventDefault();      // da se stranica ne pomiče strelicom
    }});
//diraju li se dba objekta loptica-cigla, loptica-reket
function overlaps (ax,ay,aw,ah,bx,by,bw,bh){
    let preklapanjex;
    let preklapanjey;
    if ((ax<bx+bw)&&(ax + aw > bx)){
        preklapanjex = true;
    }else{
        preklapanjex = false;
    }
    if ((ay<by+bh)&&(ay + ah > by)){
        preklapanjey = true;
    }else{
        preklapanjey = false;
    }    return preklapanjex&& preklapanjey

}


setInterval(mainLoop, 20);
