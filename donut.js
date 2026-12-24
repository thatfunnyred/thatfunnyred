
const { createCanvas } = require("canvas");
const GIFEncoder = require("gifencoder");
const fs = require("fs");

const WIDTH = 800;
const HEIGHT = 500;
const FRAMES = 60;
const FPS_DELAY = 50;

const canvas = createCanvas(WIDTH, HEIGHT);
const ctx = canvas.getContext("2d");

const encoder = new GIFEncoder(WIDTH, HEIGHT);
const stream = encoder.createReadStream();
const output = fs.createWriteStream("donut.gif");

stream.pipe(output);

const ASCII = ".,-~:;=!*#$@";

function renderDonut(A, B) {
    const buffer = Array(80 * 40).fill(" ");
    const zbuffer = Array(80 * 40).fill(0);

    for (let theta = 0; theta < 2 * Math.PI; theta += 0.07) {
        for (let phi = 0; phi < 2 * Math.PI; phi += 0.02) {

            const sinA = Math.sin(A);
            const cosA = Math.cos(A);
            const sinB = Math.sin(B);
            const cosB = Math.cos(B);

            const sinTheta = Math.sin(theta);
            const cosTheta = Math.cos(theta);
            const sinPhi = Math.sin(phi);
            const cosPhi = Math.cos(phi);

            const h = cosTheta + 2;

            const D = 1 / (
                sinPhi * h * sinA +
                sinTheta * cosA + 5
            );

            const t =
                sinPhi * h * cosA -
                sinTheta * sinA;

            const x = Math.floor(
                40 + 30 * D *
                (cosPhi * h * cosB - t * sinB)
            );

            const y = Math.floor(
                20 + 15 * D *
                (cosPhi * h * sinB + t * cosB)
            );

            const index = x + 80 * y;

            const N = Math.floor(8 * (
                (sinTheta * sinA -
                sinPhi * cosTheta * cosA) * cosB
                - sinPhi * cosTheta * sinA
                - sinTheta * cosA
                - cosPhi * cosTheta * sinB
            ));

            if (
                x >= 0 && x < 80 &&
                y >= 0 && y < 40 &&
                D > zbuffer[index]
            ) {
                zbuffer[index] = D;
                buffer[index] = ASCII[
                    Math.max(0, Math.min(11, N))
                ];
            }
        }
    }

    return buffer;
}

function drawFrame(A, B) {
    const buffer = renderDonut(A, B);

    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.font = "bold 11px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillStyle = "#00ff66";

    for (let y = 0; y < 40; y++) {
        const line = buffer
            .slice(y * 80, (y + 1) * 80)
            .join("");

        ctx.fillText(
            line,
            WIDTH / 2,
            35 + y * 11
        );
    }
}

async function generate() {
    encoder.start();
    encoder.setRepeat(0);
    encoder.setDelay(FPS_DELAY);
    encoder.setQuality(10);

    for (let i = 0; i < FRAMES; i++) {
        const A = i * 0.08;
        const B = i * 0.04;

        drawFrame(A, B);
        encoder.addFrame(ctx);

        console.log(`Generated frame ${i + 1}/${FRAMES}`);
    }

    encoder.finish();

    await new Promise((resolve, reject) => {
        output.on("finish", resolve);
        output.on("error", reject);
    });

    console.log("🍩 donut.gif generated successfully!");
}

generate().catch(console.error);

