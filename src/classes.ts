import { Vector } from './types/types'

class Agent {
    position: Vector;
    size: number;
    speed: number;
    maxSpeed: number;
    acceleration: number;
    health: number;
    food: number;
    water: number;
    energy: number;
    controls: Controls;
    angle: number; 
    targetAngle: number;
    rays: Ray[];
    intersections: { rayIndex: number, point: Vector, type: 'boundary' | 'agent' }[];
    viewDistance: number;
    color: string;
    rayColor: string;
    intersectedRayColor: string;
    fov: number;
    rotationSpeed: number;
    rayStep: number; // in radians

    constructor(
        position: Vector, 
        viewDistance: number = 50, 
        fov: number = 70, 
        rotationSpeed: number = 0.08,
        rayStep: number = 3  // default 2 degrees
    ) {
        this.position = position;
        this.size = 5;
        this.speed = .5;
        this.maxSpeed = 2;
        this.acceleration = 0.01;
        this.health = 100;
        this.food = 100;
        this.water = 100;
        this.energy = 100;
        this.controls = new Controls();
        this.fov = fov * (Math.PI / 180);
        this.rayStep = rayStep * (Math.PI / 180);
        const rayCount = Math.floor(this.fov / this.rayStep);
        const startAngle = -this.fov / 2;
        this.viewDistance = viewDistance;
        this.rays = Array.from({ length: rayCount }, (_, i) => {
            const angle = startAngle + i * this.rayStep;
            return new Ray(this.position, angle, this.viewDistance);
        });
        this.angle = 0; 
        this.targetAngle = 0;
        this.intersections = [];
        const colors = ['blue', 'cyan', 'red', 'magenta', 'purple']
        let colorIndex = Number((Math.random() * 5).toPrecision(1));

        this.color = colors[colorIndex]
        this.rayColor = colors[colorIndex+1] || 'green'
        this.intersectedRayColor = colors[colorIndex-1] || 'white'
        this.rotationSpeed = rotationSpeed

    }

    update(boundaries: Boundary[], otherAgents: Agent[]) {
        // Update rays and find intersections first
        const rayCount = Math.floor(this.fov / this.rayStep);
        const startAngle = this.angle - this.fov / 2;
        this.intersections = []; // Clear old intersections

        this.rays = Array.from({ length: rayCount }, (_, i) => {
            const angle = startAngle + i * this.rayStep;
            const ray = new Ray(this.position, angle, this.viewDistance);

            let closestIntersection = null;
            let minDistance = Infinity;
            let intersectionType: 'boundary' | 'agent' = 'boundary';

            // Check against boundaries
            boundaries.forEach(boundary => {
                const intersection = ray.cast(boundary);
                if (intersection) {
                    const distance = Math.hypot(intersection.x - this.position.x, intersection.y - this.position.y);
                    if (distance < minDistance) {
                        minDistance = distance;
                        closestIntersection = intersection;
                        intersectionType = 'boundary';
                    }
                }
            });

            // Check against other agents
            otherAgents.forEach(otherAgent => {
                if (otherAgent !== this) { // Don't check intersection with self
                    const intersection = ray.cast(otherAgent);
                    if (intersection) {
                        const distance = Math.hypot(intersection.x - this.position.x, intersection.y - this.position.y);
                        if (distance < minDistance) {
                            minDistance = distance;
                            closestIntersection = intersection;
                            intersectionType = 'agent';
                        }
                    }
                }
            });

            if (closestIntersection) {
                this.intersections.push({ rayIndex: i, point: closestIntersection, type: intersectionType });
            }

            return ray;
        });

        // Move toward the closest intersection if any
        let dx = 0, dy = 0;
        if (this.intersections.length > 0) {
            // Find the closest intersection point
            let minDist = Infinity;
            let closest = null;
            let type = null;
            this.intersections.forEach(inter => {
                const dist = Math.hypot(inter.point.x - this.position.x, inter.point.y - this.position.y);
                if (dist < minDist) {
                    minDist = dist;
                    closest = inter.point;
                    type = inter.type
                }
            });
            if (closest && type != 'boundary') {
                dx = closest.x - this.position.x;
                dy = closest.y - this.position.y;
                const length = Math.sqrt(dx * dx + dy * dy);
                if (length > 0) {
                    dx /= length;
                    dy /= length;
                }
            }
        } else {
            // Fallback to controls
            if (this.controls.forward) dy -= 1;
            if (this.controls.backward) dy += 1;
            if (this.controls.left) dx -= 1;
            if (this.controls.right) dx += 1;
            if (dx !== 0 || dy !== 0) {
                const length = Math.sqrt(dx * dx + dy * dy);
                dx /= length;
                dy /= length;
            }
        }

        // Accelerate speed up to maxSpeed
        if (dx !== 0 || dy !== 0) {
            this.speed += this.acceleration;
            if (this.speed > this.maxSpeed) this.speed = this.maxSpeed;

            this.position.x += dx * this.speed;
            this.position.y += dy * this.speed;
            // Set target angle to movement direction
            this.targetAngle = Math.atan2(dy, dx);
        } else {
            // Reset speed when not moving
            this.speed = 0;
        }

        const lerpSpeed = this.rotationSpeed;
        const delta = ((this.targetAngle - this.angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        this.angle += delta * lerpSpeed;

        // Normalize the final angle to be between 0 and 2π
        this.angle = ((this.angle % (2 * Math.PI)) + (2 * Math.PI)) % (2 * Math.PI);

        if (this.speed > this.maxSpeed) {
            this.speed = this.maxSpeed;
        }
    }
    

    draw(ctx: CanvasRenderingContext2D) {
        ctx.save();
        ctx.translate(this.position.x, this.position.y);
        ctx.rotate(this.angle);
        ctx.beginPath();
        ctx.arc(0, 0, this.size, 0, 2 * Math.PI);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.restore();
    }

    drawRays(ctx: CanvasRenderingContext2D) {
        this.rays.forEach((ray, i) => {
            const intersection = this.intersections.find(inter => inter.rayIndex === i);
            if (intersection) {
                ctx.beginPath();
                ctx.moveTo(this.position.x, this.position.y);
                ctx.lineTo(intersection.point.x, intersection.point.y);
                
                // Use different colors based on intersection type
                ctx.strokeStyle = intersection.type === 'agent' ? 'orange' : this.intersectedRayColor;
                ctx.stroke();

                ctx.beginPath();
                ctx.arc(intersection.point.x, intersection.point.y, 3, 0, 2 * Math.PI);
                ctx.fillStyle = intersection.type === 'agent' ? 'orange' : this.intersectedRayColor;
                ctx.fill();
            } else {
                ray.draw(ctx, this.rayColor);
            }
        });
    }
}

class Controls {
    forward: boolean;
    backward: boolean;
    left: boolean;
    right: boolean;

    constructor() {
        this.forward = false;
        this.backward = false;
        this.left = false;
        this.right = false;

        this.#addKeyboardListeners();
    }

    #addKeyboardListeners() {
        document.onkeydown = (event: KeyboardEvent) => {
            switch (event.key) {
                case 'w':
                    this.forward = true;
                    break;
                case 's':
                    this.backward = true;
                    break;
                case 'a':
                    this.left = true;
                    break;
                case 'd':
                    this.right = true;
                    break;
            }
        }
        document.onkeyup = (event: KeyboardEvent) => {
            switch (event.key) {
                case 'w':
                    this.forward = false;
                    break;
                case 's':
                    this.backward = false;
                    break;
                case 'a':
                    this.left = false;
                    break;
                case 'd':
                    this.right = false;
                    break;
            }
        }
        
    }
}

class Ray {
    position: Vector;
    angle: number;
    length: number;

    constructor(position: Vector, angle: number, length: number) {
        this.position = position;
        this.angle = angle;
        this.length = length;
    }

    draw(ctx: CanvasRenderingContext2D, color: string = 'green') {
        ctx.save();
        ctx.translate(this.position.x, this.position.y);
        ctx.rotate(this.angle);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(this.length, 0);
        ctx.strokeStyle = color;
        ctx.stroke();

        // Draw green ball at the end of the line
        ctx.beginPath();
        ctx.arc(this.length, 0, 3, 0, 2 * Math.PI);
        ctx.fillStyle = color;
        ctx.fill();

        ctx.restore();
    }

    cast(boundary: Boundary | Agent): Vector | null {
        if (boundary instanceof Boundary) {
            // Ray-Line intersection (for boundaries)
            const x1 = boundary.start.x;
            const y1 = boundary.start.y;
            const x2 = boundary.end.x;
            const y2 = boundary.end.y;

            const x3 = this.position.x;
            const y3 = this.position.y;
            const x4 = this.position.x + Math.cos(this.angle) * this.length;
            const y4 = this.position.y + Math.sin(this.angle) * this.length;

            const denominator = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);

            if (denominator === 0) {
                return null;
            }

            const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denominator;
            const u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / denominator;

            if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
                const intersectionX = x1 + t * (x2 - x1);
                const intersectionY = y1 + t * (y2 - y1);
                return { x: intersectionX, y: intersectionY };
            }

            return null;  
        } else {
            // Ray-Circle intersection (for agents)
            const agent = boundary as Agent;
            const cx = agent.position.x; // Circle center x
            const cy = agent.position.y; // Circle center y
            const r = agent.size;        // Circle radius

            // Ray start point
            const rx = this.position.x;
            const ry = this.position.y;
            
            // Ray direction
            const dx = Math.cos(this.angle);
            const dy = Math.sin(this.angle);

            // Vector from ray start to circle center
            const fx = rx - cx;
            const fy = ry - cy;

            // Quadratic equation coefficients for ray-circle intersection
            const a = dx * dx + dy * dy; // Should be 1 for normalized direction
            const b = 2 * (fx * dx + fy * dy);
            const c = fx * fx + fy * fy - r * r;

            const discriminant = b * b - 4 * a * c;

            if (discriminant < 0) {
                // No intersection
                return null;
            }

            const sqrt_discriminant = Math.sqrt(discriminant);
            const t1 = (-b - sqrt_discriminant) / (2 * a);
            const t2 = (-b + sqrt_discriminant) / (2 * a);

            // We want the closest positive intersection within ray length
            let t = null;
            if (t1 >= 0 && t1 <= this.length) {
                t = t1;
            } else if (t2 >= 0 && t2 <= this.length) {
                t = t2;
            }

            if (t !== null) {
                const intersectionX = rx + t * dx;
                const intersectionY = ry + t * dy;
                return { x: intersectionX, y: intersectionY };
            }

            return null;
        }
    }
}

class Boundary {
    start: Vector;
    end: Vector;

    constructor(start: Vector, end: Vector) {
        this.start = start;
        this.end = end;
    }

    draw(ctx: CanvasRenderingContext2D) {
        ctx.beginPath();
        ctx.moveTo(this.start.x, this.start.y);
        ctx.lineTo(this.end.x, this.end.y);
        ctx.strokeStyle = 'white';
        ctx.stroke();
    }
}

export { Agent, Controls, Ray, Boundary };