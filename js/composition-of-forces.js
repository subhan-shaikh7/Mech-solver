
const forceInputs = document.getElementById("forceInputs");
const addForceBtn = document.getElementById("addForceBtn");
const calculateBtn = document.getElementById("calculateBtn");
const resetBtn = document.getElementById("resetBtn");
const result = document.getElementById("result");
const forceDiagram = document.getElementById("forceDiagram");

const MAX_FORCES = 10;
const MIN_FORCES = 2;

// Starting values for testing.
const defaultForces = [
    { magnitude: 50, angle: 0 },
    { magnitude: 40, angle: 90 }
];

// Display a force input row.
function addForceRow(magnitude = "", angle = "") {
    const count = forceInputs.children.length;

    if (count >= MAX_FORCES) {
        alert("You can enter a maximum of 10 forces.");
        return;
    }

    const row = document.createElement("div");
    row.className = "force-row";

    row.innerHTML = `
        <span class="force-label">F${count + 1}</span>

        <input
            type="number"
            class="force-magnitude"
            placeholder="Magnitude"
            min="0"
            step="any"
            value="${magnitude}"
        >

        <input
            type="number"
            class="force-angle"
            placeholder="Angle"
            step="any"
            value="${angle}"
        >

        <button type="button" class="remove-btn">
            Remove
        </button>
    `;

    forceInputs.appendChild(row);
    updateForceNumbers();
}

// Update force labels after removing a row.
function updateForceNumbers() {
    const rows = forceInputs.querySelectorAll(".force-row");

    rows.forEach((row, index) => {
        row.querySelector(".force-label").textContent = `F${index + 1}`;
        row.querySelector(".remove-btn").disabled =
            rows.length <= MIN_FORCES;

        row.querySelector(".remove-btn").style.opacity =
            rows.length <= MIN_FORCES ? "0.4" : "1";
    });

    addForceBtn.disabled = rows.length >= MAX_FORCES;
    addForceBtn.style.opacity =
        rows.length >= MAX_FORCES ? "0.5" : "1";
}

// Remove a force row.
forceInputs.addEventListener("click", function (event) {
    if (!event.target.classList.contains("remove-btn")) {
        return;
    }

    if (forceInputs.children.length <= MIN_FORCES) {
        return;
    }

    event.target.closest(".force-row").remove();

    updateForceNumbers();
    clearResult();
});

// Read and validate all force values.
function getForces() {
    const rows = forceInputs.querySelectorAll(".force-row");
    const forces = [];

    if (rows.length < MIN_FORCES) {
        throw new Error("Please enter at least two forces.");
    }

    rows.forEach((row, index) => {
        const magnitudeInput = row.querySelector(".force-magnitude");
        const angleInput = row.querySelector(".force-angle");

        if (
            magnitudeInput.value.trim() === "" ||
            angleInput.value.trim() === ""
        ) {
            throw new Error(`Please complete the details of Force ${index + 1}.`);
        }

        const magnitude = Number(magnitudeInput.value);
        const angle = Number(angleInput.value);

        if (!Number.isFinite(magnitude) || magnitude <= 0) {
            throw new Error(`Force ${index + 1} magnitude must be greater than zero.`);
        }

        if (!Number.isFinite(angle)) {
            throw new Error(`Please enter a valid angle for Force ${index + 1}.`);
        }

        forces.push({
            name: `F${index + 1}`,
            magnitude,
            angle
        });
    });

    return forces;
}

// Format numbers neatly.
function format(value) {
    if (Math.abs(value) < 0.0000001) {
        return "0";
    }

    return Number(value.toFixed(3)).toString();
}

// Normalize direction between 0 and 360 degrees.
function normalizeAngle(angle) {
    return (angle + 360) % 360;
}

// Calculate composition of forces.
function calculateResultant() {
    try {
        const forces = getForces();

        let sumFx = 0;
        let sumFy = 0;

        const calculations = [];

        // Step 1: Resolve each force into components.
        forces.forEach(force => {
            const radians = force.angle * Math.PI / 180;

            const fx = force.magnitude * Math.cos(radians);
            const fy = force.magnitude * Math.sin(radians);

            sumFx += fx;
            sumFy += fy;

            calculations.push({
                ...force,
                fx,
                fy
            });
        });

        // Step 2: Calculate resultant magnitude.
        const resultant = Math.sqrt(
            sumFx * sumFx + sumFy * sumFy
        );

        // Step 3: Calculate resultant direction.
        const zeroTolerance = 0.000000001;

        let direction = null;

        if (resultant > zeroTolerance) {
            direction = normalizeAngle(
                Math.atan2(sumFy, sumFx) * 180 / Math.PI
            );
        }

        // Build the solution.
        let solution = `
            <div class="result-box">
                <h3>Step 1: Resolve All Forces</h3>
                <p>Horizontal component: Fx = F cos θ</p>
                <p>Vertical component: Fy = F sin θ</p>
            </div>
        `;

        calculations.forEach(force => {
            solution += `
                <div class="solution-step">
                    <h3>${force.name}</h3>

                    <p>Force magnitude = ${format(force.magnitude)} N</p>
                    <p>Angle = ${format(force.angle)}°</p>

                    <p>Fx = F cos θ</p>
                    <p>Fx = ${format(force.magnitude)} × cos(${format(force.angle)}°)</p>
                    <p>Fx = ${format(force.fx)} N</p>

                    <p>Fy = F sin θ</p>
                    <p>Fy = ${format(force.magnitude)} × sin(${format(force.angle)}°)</p>
                    <p>Fy = ${format(force.fy)} N</p>
                </div>
            `;
        });

        solution += `
            <div class="result-box">
                <h3>Step 2: Find the Sum of Components</h3>

                <p>ΣFx = ${calculations.map(f => format(f.fx)).join(" + ")}</p>
                <p><strong>ΣFx = ${format(sumFx)} N</strong></p>

                <p>ΣFy = ${calculations.map(f => format(f.fy)).join(" + ")}</p>
                <p><strong>ΣFy = ${format(sumFy)} N</strong></p>
            </div>

            <div class="result-box">
                <h3>Step 3: Calculate Resultant Magnitude</h3>

                <p>R = √[(ΣFx)² + (ΣFy)²]</p>
                <p>R = √[(${format(sumFx)})² + (${format(sumFy)})²]</p>
                <p class="answer">R = ${format(resultant)} N</p>
            </div>
        `;

        if (direction !== null) {
            solution += `
                <div class="result-box">
                    <h3>Step 4: Calculate Resultant Direction</h3>

                    <p>θ = tan⁻¹(ΣFy / ΣFx), with quadrant determined by atan2</p>
                    <p>θ = ${format(direction)}° anticlockwise from the positive X-axis</p>
                </div>

                <div class="result-box">
                    <h3>Final Answer</h3>

                    <p class="answer">Resultant Force = ${format(resultant)} N</p>
                    <p class="answer">Direction = ${format(direction)}°</p>

                    <p>The given forces can be replaced by one equivalent resultant force.</p>
                </div>
            `;
        } else {
            solution += `
                <div class="result-box">
                    <h3>Final Answer</h3>
                    <p class="answer">Resultant Force = 0 N</p>
                    <p>The forces are in equilibrium in translation.</p>
                    <p>Resultant direction is undefined because the resultant is zero.</p>
                </div>
            `;
        }

        result.innerHTML = solution;

        drawDiagram(calculations, sumFx, sumFy, resultant);

    } catch (error) {
        result.innerHTML = `<p class="error">${error.message}</p>`;
    }
}

// Draw all forces from a common point.
function drawDiagram(forces, sumFx, sumFy, resultant) {
    const centerX = 325;
    const centerY = 215;

    const maxForce = Math.max(
        ...forces.map(force => force.magnitude),
        resultant,
        1
    );

    const scale = 125 / maxForce;

    let drawing = `
        <defs>
            <marker id="forceArrow"
                markerWidth="8" markerHeight="8"
                refX="6" refY="3"
                orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#168fb5"/>
            </marker>

            <marker id="resultArrow"
                markerWidth="9" markerHeight="9"
                refX="7" refY="3.5"
                orient="auto">
                <path d="M0,0 L0,7 L8,3.5 z" fill="#e05252"/>
            </marker>
        </defs>

        <line x1="35" y1="${centerY}" x2="615" y2="${centerY}"
              class="axis-line"/>

        <line x1="${centerX}" y1="25" x2="${centerX}" y2="405"
              class="axis-line"/>

        <text x="620" y="${centerY + 5}" class="diagram-text">+X</text>
        <text x="${centerX + 8}" y="25" class="diagram-text">+Y</text>
        <circle cx="${centerX}" cy="${centerY}" r="4" fill="#102b49"/>
    `;

    // Draw individual forces.
    forces.forEach((force, index) => {
        const radians = force.angle * Math.PI / 180;

        const dx = force.magnitude * Math.cos(radians) * scale;
        const dy = force.magnitude * Math.sin(radians) * scale;

        const endX = centerX + dx;
        const endY = centerY - dy;

        drawing += `
            <line
                x1="${centerX}" y1="${centerY}"
                x2="${endX}" y2="${endY}"
                class="force-arrow"
                marker-end="url(#forceArrow)"
            />

            <text
                x="${endX + (dx >= 0 ? 8 : -28)}"
                y="${endY - 8 - index * 3}"
                class="diagram-text"
            >${force.name}</text>
        `;
    });

    // Draw resultant.
    if (resultant > 0.000000001) {
        const endX = centerX + sumFx * scale;
        const endY = centerY - sumFy * scale;

        drawing += `
            <line
                x1="${centerX}" y1="${centerY}"
                x2="${endX}" y2="${endY}"
                class="resultant-arrow"
                marker-end="url(#resultArrow)"
            />

            <text
                x="${endX + 10}"
                y="${endY - 12}"
                class="diagram-text"
                style="fill:#e05252"
            >R</text>
        `;
    }

    forceDiagram.innerHTML = drawing;
}

// Clear the previous answer and diagram.
function clearResult() {
    result.innerHTML = `
        <p>Enter the force details and click Calculate Resultant.</p>
    `;

    forceDiagram.innerHTML = `
        <text x="325" y="215" text-anchor="middle">
            Force diagram will appear here.
        </text>
    `;
}

// Add force button.
addForceBtn.addEventListener("click", () => {
    addForceRow();
    clearResult();
});

// Calculate button.
calculateBtn.addEventListener("click", calculateResultant);

// Reset button.
resetBtn.addEventListener("click", () => {
    forceInputs.innerHTML = "";

    defaultForces.forEach(force => {
        addForceRow(force.magnitude, force.angle);
    });

    clearResult();
});

// Load the two default forces.
defaultForces.forEach(force => {
    addForceRow(force.magnitude, force.angle);
});
