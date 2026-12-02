
const inputP = document.getElementById("forceP");
const inputR = document.getElementById("resultant");
const inputAngle = document.getElementById("angle");

const solveBtn = document.getElementById("solveBtn");
const resetBtn = document.getElementById("resetBtn");

const drawing = document.getElementById("drawing");
const solution = document.getElementById("solution");
const status = document.getElementById("status");

const defaults = {
    P: 4,
    R: 8,
    angle: 60
};

function rad(degrees) {
    return degrees * Math.PI / 180;
}

function fmt(value) {
    return (Math.abs(value) < 0.005 ? 0 : value).toFixed(2);
}

function calculate() {

    const P = Number(inputP.value);
    const R = Number(inputR.value);
    const angle = Number(inputAngle.value);

    if (
        inputP.value.trim() === "" ||
        inputR.value.trim() === "" ||
        inputAngle.value.trim() === "" ||
        !Number.isFinite(P) ||
        !Number.isFinite(R) ||
        !Number.isFinite(angle)
    ) {
        showError("Please enter valid values in all fields.");
        return;
    }

    if (P <= 0 || R <= 0) {
        showError("Both force magnitudes must be greater than zero.");
        return;
    }

    if (angle <= 0 || angle >= 180) {
        showError("The angle must be greater than 0° and less than 180°.");
        return;
    }

    // Resultant components

    const Rx = R * Math.cos(rad(angle));
    const Ry = R * Math.sin(rad(angle));

    // Known force P acts along positive X

    const Qx = Rx - P;
    const Qy = Ry;

    // Unknown force magnitude

    const Q = Math.hypot(Qx, Qy);

    // Direction of Q measured from positive X axis

    let direction = Math.atan2(Qy, Qx) * 180 / Math.PI;

    if (direction < 0) {
        direction += 360;
    }

    // Verify resultant

    const checkX = P + Qx;
    const checkY = Qy;

    const checkMagnitude = Math.hypot(checkX, checkY);

    const checkAngle =
        Math.atan2(checkY, checkX) * 180 / Math.PI;

    drawDiagram(P, Qx, Qy, R, angle);

    status.textContent = "Calculation completed successfully.";

    solution.innerHTML = `

        <h3>Step 1: Given Data</h3>

        <p>Known force P = ${fmt(P)} kN</p>
        <p>Resultant R = ${fmt(R)} kN</p>
        <p>Angle between P and R = ${fmt(angle)}°</p>

        <h3>Step 2: Formula</h3>

        <p>Horizontal component of resultant:</p>

        <p>Rx = R cos θ</p>

        <p>Vertical component of resultant:</p>

        <p>Ry = R sin θ</p>

        <h3>Step 3: Resolve Resultant</h3>

        <p>Rx = ${fmt(R)} × cos ${fmt(angle)}°</p>
        <p>Rx = ${fmt(Rx)} kN</p>

        <p>Ry = ${fmt(R)} × sin ${fmt(angle)}°</p>
        <p>Ry = ${fmt(Ry)} kN</p>

        <h3>Step 4: Calculate Unknown Force</h3>

        <p>Qx = Rx - P</p>

        <p>
            Qx = ${fmt(Rx)} - ${fmt(P)}
            = ${fmt(Qx)} kN
        </p>

        <p>Qy = Ry</p>

        <p>Qy = ${fmt(Qy)} kN</p>

        <h3>Step 5: Magnitude of Unknown Force</h3>

        <p>Q = √(Qx² + Qy²)</p>

        <p>
            Q = √(${fmt(Qx)}² + ${fmt(Qy)}²)
        </p>

        <p>Q = ${fmt(Q)} kN</p>

        <h3>Step 6: Direction of Unknown Force</h3>

        <p>θQ = tan⁻¹(Qy / Qx), using the correct quadrant.</p>

        <p>θQ = ${fmt(direction)}° from the positive direction of P.</p>

        <h3>Step 7: Verification</h3>

        <p>Reconstructed horizontal resultant = ${fmt(checkX)} kN</p>
        <p>Reconstructed vertical resultant = ${fmt(checkY)} kN</p>
        <p>Reconstructed resultant magnitude = ${fmt(checkMagnitude)} kN</p>
        <p>Reconstructed resultant direction = ${fmt(checkAngle)}°</p>

        <p style="color:#249b68;font-weight:bold;">
            ${Math.abs(checkMagnitude - R) < 0.000001
                ? "Verification successful! The forces produce the given resultant."
                : "Please check the entered values."}
        </p>

        <h3>Step 8: Final Answer</h3>

        <div class="answer">
            Magnitude of unknown force Q = ${fmt(Q)} kN
            <br>
            Direction of Q = ${fmt(direction)}°
            <br>
            Measured anticlockwise from the known force P.
        </div>
    `;
}

// Draw parallelogram using force vectors

function drawDiagram(P, Qx, Qy, R, angle) {

    const originX = 65;
    const originY = 275;

    const maxValue = Math.max(
        P,
        Math.abs(Qx),
        Math.abs(Qy),
        R
    );

    const scale = 170 / maxValue;

    const px = originX + P * scale;
    const py = originY;

    const rx = originX + (P + Qx) * scale;
    const ry = originY - Qy * scale;

    const qEndX = originX + Qx * scale;
    const qEndY = originY - Qy * scale;

    drawing.innerHTML = `

        <line x1="35" y1="${originY}" x2="430" y2="${originY}"
            stroke="#9aa8b8" stroke-width="1.5"/>

        <line x1="${originX}" y1="25" x2="${originX}" y2="305"
            stroke="#9aa8b8" stroke-width="1.5"/>

        <polygon
            points="${originX},${originY} ${px},${py} ${rx},${ry} ${qEndX},${qEndY}"
            fill="#45c4e8"
            fill-opacity="0.08"
            stroke="#a8b7c7"
            stroke-dasharray="5 5"
        />

        <line
            x1="${originX}" y1="${originY}"
            x2="${px}" y2="${py}"
            stroke="#159bd0" stroke-width="3.5"
            marker-end="url(#blueArrow)"
        />

        <line
            x1="${originX}" y1="${originY}"
            x2="${qEndX}" y2="${qEndY}"
            stroke="#e58b29" stroke-width="3.5"
            marker-end="url(#orangeArrow)"
        />

        <line
            x1="${originX}" y1="${originY}"
            x2="${rx}" y2="${ry}"
            stroke="#249b68" stroke-width="3.5"
            marker-end="url(#greenArrow)"
        />

        <text x="${(originX + px) / 2}" y="${originY + 23}"
            fill="#159bd0" font-size="14" font-weight="bold">P</text>

        <text x="${(originX + qEndX) / 2 + 8}"
            y="${(originY + qEndY) / 2 - 10}"
            fill="#e58b29" font-size="14" font-weight="bold">Q</text>

        <text x="${(originX + rx) / 2 + 8}"
            y="${(originY + ry) / 2 - 12}"
            fill="#249b68" font-size="14" font-weight="bold">R</text>

        <text x="420" y="${originY + 22}"
            fill="currentColor" font-size="12">X</text>

        <text x="${originX - 18}" y="28"
            fill="currentColor" font-size="12">Y</text>

        <circle cx="${originX}" cy="${originY}"
            r="4" fill="#102b49"/>
    `;
}

function showError(message) {

    status.textContent = "Calculation could not be completed.";

    solution.innerHTML = `<p class="error">${message}</p>`;

    drawing.innerHTML = "";
}

function resetCalculator() {

    inputP.value = defaults.P;
    inputR.value = defaults.R;
    inputAngle.value = defaults.angle;

    calculate();
}

solveBtn.addEventListener("click", calculate);
resetBtn.addEventListener("click", resetCalculator);

[inputP, inputR, inputAngle].forEach(input => {
    input.addEventListener("input", calculate);
});

calculate();
