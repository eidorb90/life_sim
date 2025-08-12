import { Agent, Boundary } from './classes';

const canvas = document.getElementById('simCanvas') as HTMLCanvasElement;
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const ctx = canvas.getContext('2d');
const agent1 = new Agent({x: canvas.width / 2, y: canvas.height / 2}, 100, 90); 
const agent2 = new Agent({x: canvas.width / 4, y: canvas.height / 4}, 200, 80); 
const agent3 = new Agent({x: canvas.width / 4, y: canvas.height / 2}, 50, 50); 

let mouse = { x: canvas.width / 2, y: canvas.height / 2 };

canvas.addEventListener('mousemove', (event) => {
    mouse.x = event.clientX;
    mouse.y = event.clientY;
});



function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Mouse Boundaries
    const mouseBoundary1 = new Boundary(
        { x: mouse.x - 20, y: mouse.y + 20 }, 
        { x: mouse.x + 20, y: mouse.y + 20 },
    );    
    const mouseBoundary2 = new Boundary(
        { x: mouse.x + 20, y: mouse.y + 20 },
        { x: mouse.x + 20, y: mouse.y - 20 }
    );
    const mouseBoundary3 = new Boundary(
        { x: mouse.x + 20, y: mouse.y - 20 },
        { x: mouse.x - 20, y: mouse.y - 20 }
    );    
    const mouseBoundary4 = new Boundary(
        { x: mouse.x - 20, y: mouse.y - 20 },
        { x: mouse.x - 20, y: mouse.y + 20 }
    );

    const wallTop = new Boundary(
        { x: 0, y: 0 },
        { x: canvas.width, y: 0 }
    );
    const wallRight = new Boundary(
        { x: canvas.width, y: 0 },
        { x: canvas.width, y: canvas.height }
    );
    const wallBottom = new Boundary(
        { x: canvas.width, y: canvas.height },
        { x: 0, y: canvas.height }
    );
    const wallLeft = new Boundary(
        { x: 0, y: canvas.height },
        { x: 0, y: 0 }
    );



    const boundaries = [mouseBoundary1, mouseBoundary2, mouseBoundary3, mouseBoundary4, wallBottom, wallTop, wallLeft, wallRight]
    const agents = [agent1, agent2, agent3]

    for (const agent of agents) {
        agent.update(boundaries, agents);
        agent.draw(ctx);
        agent.drawRays(ctx);
    }

    for (const boundary of boundaries) {
        boundary.draw(ctx);
    }

    requestAnimationFrame(animate);
}

animate();
