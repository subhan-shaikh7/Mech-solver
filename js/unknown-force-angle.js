
const forceContainer = document.getElementById("forceContainer");
const addForceBtn = document.getElementById("addForce");
const calculateBtn = document.getElementById("calculateBtn");
const resetBtn = document.getElementById("resetBtn");
const result = document.getElementById("result");
const diagram = document.getElementById("forceDiagram");

let forceCount = 0;

function addForce(magnitude = "", angle = "") {
    if (forceCount >= 10) {
        alert("Maximum 10 known forces are allowed.");
        return;
    }

    forceCount++;

    const row = document.createElement("div");
    row.className = "force-row";

    row.innerHTML = `
        <div class="force-title">Known Force F${forceCount}</div>

        <div class="field">
            <label>Force Magnitude (N)</label>
            <input type="number" class="magnitude" min="0" step="any"
                   placeholder="Enter force" value="${magnitude}">
        </div>

        <div class="field">
            <label>Angle (Degrees)</label>
            <input type="number" class="angle" step="any"
                   placeholder="Enter angle" value="${angle}">
        </div>

        <button type="button" class="remove-btn">Remove</button>
    `;

    row.querySelector(".remove-btn").addEventListener("click", () => {
        row.remove();
        updateForceTitles();
    });

    forceContainer.appendChild(row);
    updateForceTitles();
}

function updateForceTitles() {
    const rows = document.querySelectorAll(".force-row");

    rows.forEach((row, index) => {
        row.querySelector(".force-title").textContent =
            `Known Force F${index + 1}`;
    });

    forceCount = rows.length;
}

function getForces() {
    const rows = document.querySelectorAll(".force-row");

    if (rows.length === 0) {
        throw new Error("Please enter at least one known force.");
    }

    const forces = [];

    rows.forEach((row, index) => {
        const magnitudeInput = row.querySelector(".magnitude");
        const angleInput = row.querySelector(".angle");

        if (magnitudeInput.value.trim() === "" ||
            angleInput.value.trim() === "") {
            throw new Error(`Please complete all fields for Force F${index + 1}.`);
        }

        const magnitude = Number(magnitudeInput.value);
        const angle = Number(angleInput.value);

        if (!Number.isFinite(magnitude) || magnitude <= 0) {
            throw new Error(`Force F${index + 1} must be greater than zero.`);
        }

        if (!Number.isFinite(angle)) {
            throw new Error(`Enter a valid angle for Force F${index + 1}.`);
        }

        const radians = angle * Math.PI / 180;

        forces.push({
            magnitude,
            angle,
            fx: magnitude * Math.cos(radians),
            fy: magnitude * Math.sin(radians)
        });
    });

    return forces;
}

function format(value) {
    return Math.abs(value) < 0.000001 ? "0.00" : value.toFixed(2);
}

function calculate() {
    try {
        const forces = getForces();

        let sumFx = 0;
        let sumFy = 0;

        forces.forEach(force => {
            sumFx += force.fx;
            sumFy += force.fy;
        });

        // The unknown force must cancel the known force components.
        const unknownFx = -sumFx;
        const unknownFy = -sumFy;

        const unknownMagnitude = Math.hypot(unknownFx, unknownFy);

        let unknownAngle = Math.atan2(unknownFy, unknownFx) * 180 / Math.PI;

        if (unknownAngle < 0) {
            unknownAngle += 360;
        }

        let steps = `
            <div class="result-box">
                <h3>Step 1: Resolve the known forces</h3>
                <p>Horizontal component: Fx = F cos θ</p>
                <p>Vertical component: Fy = F sin θ</p>
            </div>
        `;

        forces.forEach((force, index) => {
            steps += `
                <div class="solution-step">
                    <h3>Force F${index + 1}</h3>
                    <p>Magnitude = ${format(force.magnitude)} N</p>
                    <p>Angle = ${format(force.angle)}°</p>
                    <p>Fx = ${format(force.magnitude)} × cos(${format(force.angle)}°)</p>
                    <p>Fx = ${format(force.fx)} N</p>
                    <p>Fy = ${format(force.magnitude)} × sin(${format(force.angle)}°)</p>
                    <p>Fy = ${format(force.fy)} N</p>
                </div>
            `;
        });

        steps += `
            <div class="result-box">
                <h3>Step 2: Calculate the sum of known components</h3>
                <p>ΣFx = ${format(sumFx)} N</p>
                <p>ΣFy = ${format(sumFy)} N</p>
            </div>

            <div class="result-box">
                <h3>Step 3: Find the unknown force components</h3>
                <p>Unknown Fx = -ΣFx</p>
                <p>Unknown Fx = ${format(unknownFx)} N</p>
                <p>Unknown Fy = -ΣFy</p>
                <p>Unknown Fy = ${format(unknownFy)} N</p>
            </div>

            <div class="result-box">
                <h3>Step 4: Calculate the unknown force magnitude</h3>
                <p>F = √(Fx² + Fy²)</p>
                <p>F = √((${format(unknownFx)})² + (${format(unknownFy)})²)</p>
                <p class="answer">Unknown Force = ${format(unknownMagnitude)} N</p>
            </div>

            <div class="result-box">
                <h3>Step 5: Calculate the unknown force direction</h3>
                <p>θ = atan2(Fy, Fx)</p>
                <p class="answer">Unknown Angle = ${format(unknownAngle)}°</p>
                <p>Angle is measured anticlockwise from the positive X-axis.</p>
            </div>
        `;

        if (unknownMagnitude < 0.000001) {
            steps += `
                <div class="result-box">
                    <h3>Final Result</h3>
                    <p class="answer">The known forces are already in equilibrium.</p>
                    <p>No additional force is required. The direction is undefined.</p>
                </div>
            `;
        } else {
            steps += `
                <div class="result-box">
                    <h3>Final Answer</h3>
                    <p class="answer">Unknown Force = ${format(unknownMagnitude)} N</p>
                    <p class="answer">Unknown Angle = ${format(unknownAngle)}°</p>
                </div>
            `;
        }

        result.innerHTML = steps;

        drawDiagram(forces, unknownFx, unknownFy, unknownMagnitude);

    } catch (error) {
        result.innerHTML = `<p class="error">${error.message}</p>`;
    }
}

function drawDiagram(forces, unknownFx, unknownFy, unknownMagnitude) {
    diagram.innerHTML = `
        <defs>
            <marker id="knownArrow" markerWidth="8" markerHeight="8"
                    refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L6,3 z" fill="#168fb5"/>
            </marker>
            <marker id="unknownArrow" markerWidth="8" markerHeight="8"
                    refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L6,3 z" fill="#e74c3c"/>
            </marker>
        </defs>

        <line x1="40" y1="210" x2="560" y2="210" class="axis"/>
        <line x1="300" y1="380" x2="300" y2="30" class="axis"/>
        <text x="565" y="200" class="diagram-label">X</text>
        <text x="310" y="35" class="diagram-label">Y</text>
        <text x="310" y="225" class="diagram-label">O</text>
    `;

    const centerX = 300;
    const centerY = 210;

    // Scale arrows according to the largest force.
    const maxForce = Math.max(
        ...forces.map(f => f.magnitude),
        unknownMagnitude,
        1
    );

    const scale = 135 / maxForce;

    forces.forEach((force, index) => {
        const length = force.magnitude * scale;
        const radians = force.angle * Math.PI / 180;

        const endX = centerX + length * Math.cos(radians);
        const endY = centerY - length * Math.sin(radians);

        diagram.innerHTML += `
            <line x1="${centerX}" y1="${centerY}"
                  x2="${endX}" y2="${endY}"
                  class="force-arrow known-force"
                  marker-end="url(#knownArrow)"/>

            <text x="${endX + 8}" y="${endY - 8}"
                  class="diagram-label">F${index + 1}</text>
        `;
    });

    if (unknownMagnitude > 0.000001) {
        const length = unknownMagnitude * scale;
        const endX = centerX + length * unknownFx / unknownMagnitude;
        const endY = centerY - length * unknownFy / unknownMagnitude;

        diagram.innerHTML += `
            <line x1="${centerX}" y1="${centerY}"
                  x2="${endX}" y2="${endY}"
                  class="force-arrow unknown-force"
                  marker-end="url(#unknownArrow)"/>

            <text x="${endX + 8}" y="${endY - 8}"
                  class="diagram-label">Unknown F</text>
        `;
    }
}

addForceBtn.addEventListener("click", () => addForce());
calculateBtn.addEventListener("click", calculate);

resetBtn.addEventListener("click", () => {
    forceContainer.innerHTML = "";
    forceCount = 0;
    addForce(50, 0);
    addForce(40, 90);

    result.innerHTML = "<p>Enter the known forces and click Calculate to see the solution.</p>";

    diagram.innerHTML = `
        <line x1="40" y1="210" x2="560" y2="210" class="axis"/>
        <line x1="300" y1="380" x2="300" y2="30" class="axis"/>
        <text x="565" y="200">X</text>
        <text x="310" y="35">Y</text>
        <text x="310" y="225">O</text>
    `;
});

// Default test values
addForce(50, 0);
addForce(40, 90);
