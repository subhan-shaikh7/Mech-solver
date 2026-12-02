
/* ==========================================
   MECH SOLVER - CONCURRENT FORCE SYSTEM
   NOTEBOOK STYLE CALCULATOR
========================================== */

const forceInputs = document.getElementById("forceInputs");

const addForceBtn = document.getElementById("addForceBtn");
const solveBtn = document.getElementById("solveBtn");
const resetBtn = document.getElementById("resetBtn");

const solution = document.getElementById("solution");
const status = document.getElementById("status");
const vectors = document.getElementById("vectors");

const defaults = [
    { force: 50, angle: 0, axis: 0, side: "ccw" },
    { force: 40, angle: 0, axis: 90, side: "ccw" }
];

const colors = [
    "#159bd0", "#e58b29", "#249b68", "#9b59b6",
    "#e05252", "#16a085", "#795548", "#607d8b",
    "#d354a5", "#7c8c20"
];


/* ==========================================
   HELPER FUNCTIONS
========================================== */

function radians(degrees) {
    return degrees * Math.PI / 180;
}

function format(value) {
    const rounded = Math.abs(value) < 0.005 ? 0 : value;
    return rounded.toFixed(2);
}

function normalizeAngle(angle) {
    return ((angle % 360) + 360) % 360;
}

function signed(value) {
    if (Math.abs(value) < 0.005) return "0.00";
    return value > 0 ? `+ ${format(value)}` : `− ${format(Math.abs(value))}`;
}

function axisName(axis) {
    const names = {
        0: "Positive X-axis (+X)",
        90: "Positive Y-axis (+Y)",
        180: "Negative X-axis (-X)",
        270: "Negative Y-axis (-Y)"
    };

    return names[axis];
}


/* ==========================================
   COMPONENT FORMULA FROM REFERENCE AXIS
========================================== */

function getComponentFormula(force) {

    const angle = format(force.angle);
    const magnitude = format(force.magnitude);
    const axis = force.axis;
    const side = force.side;

    let fxFormula = "";
    let fyFormula = "";

    // Reference: +X
    if (axis === 0) {
        fxFormula = `${magnitude} cos ${angle}°`;

        fyFormula = side === "ccw"
            ? `${magnitude} sin ${angle}°`
            : `− ${magnitude} sin ${angle}°`;
    }

    // Reference: +Y
    else if (axis === 90) {
        fxFormula = side === "ccw"
            ? `− ${magnitude} sin ${angle}°`
            : `${magnitude} sin ${angle}°`;

        fyFormula = `${magnitude} cos ${angle}°`;
    }

    // Reference: -X
    else if (axis === 180) {
        fxFormula = `− ${magnitude} cos ${angle}°`;

        fyFormula = side === "ccw"
            ? `− ${magnitude} sin ${angle}°`
            : `${magnitude} sin ${angle}°`;
    }

    // Reference: -Y
    else if (axis === 270) {
        fxFormula = side === "ccw"
            ? `${magnitude} sin ${angle}°`
            : `− ${magnitude} sin ${angle}°`;

        fyFormula = `− ${magnitude} cos ${angle}°`;
    }

    return { fxFormula, fyFormula };
}


/* ==========================================
   ADD NEW FORCE
========================================== */

function addForce(force = 50, angle = 0, axis = 0, side = "ccw") {

    const count = forceInputs.querySelectorAll(".force-row").length;

    if (count >= 10) {
        alert("Maximum 10 forces can be added.");
        return;
    }

    const number = count + 1;

    const row = document.createElement("div");
    row.className = "force-row";

    row.innerHTML = `
        <h3>Force ${number} (F${number})</h3>

        <div class="field">
            <label>Magnitude of Force (N)</label>
            <input type="number" class="force-value"
                value="${force}" min="0" step="any">
        </div>

        <div class="field">
            <label>Angle (degrees)</label>
            <input type="number" class="force-angle"
                value="${angle}" min="0" max="90" step="any">
        </div>

        <div class="field">
            <label>Angle measured from</label>
            <select class="reference-axis">
                <option value="0" ${axis === 0 ? "selected" : ""}>Positive X-axis (+X)</option>
                <option value="90" ${axis === 90 ? "selected" : ""}>Positive Y-axis (+Y)</option>
                <option value="180" ${axis === 180 ? "selected" : ""}>Negative X-axis (-X)</option>
                <option value="270" ${axis === 270 ? "selected" : ""}>Negative Y-axis (-Y)</option>
            </select>
        </div>

        <div class="field">
            <label>Angle direction</label>
            <select class="angle-side">
                <option value="ccw" ${side === "ccw" ? "selected" : ""}>Anticlockwise</option>
                <option value="cw" ${side === "cw" ? "selected" : ""}>Clockwise</option>
            </select>
        </div>

        <button type="button" class="remove-btn">Remove Force</button>
    `;

    forceInputs.appendChild(row);
    updateForceNumbers();
    calculate();
}


/* ==========================================
   UPDATE FORCE NUMBERS
========================================== */

function updateForceNumbers() {

    const rows = forceInputs.querySelectorAll(".force-row");

    rows.forEach((row, index) => {
        const number = index + 1;
        row.querySelector("h3").textContent = `Force ${number} (F${number})`;
    });
}


/* ==========================================
   READ INPUT VALUES
========================================== */

function getForces() {

    const rows = forceInputs.querySelectorAll(".force-row");
    const forces = [];

    rows.forEach((row, index) => {

        const magnitudeInput = row.querySelector(".force-value");
        const angleInput = row.querySelector(".force-angle");
        const axisInput = row.querySelector(".reference-axis");
        const sideInput = row.querySelector(".angle-side");

        if (
            magnitudeInput.value.trim() === "" ||
            angleInput.value.trim() === ""
        ) {
            throw new Error(`Please enter all values for Force ${index + 1}.`);
        }

        const magnitude = Number(magnitudeInput.value);
        const angle = Number(angleInput.value);
        const axis = Number(axisInput.value);
        const side = sideInput.value;

        if (!Number.isFinite(magnitude) || !Number.isFinite(angle)) {
            throw new Error(`Invalid numerical value in Force ${index + 1}.`);
        }

        if (magnitude < 0) {
            throw new Error(`Force ${index + 1} cannot have a negative magnitude.`);
        }

        if (angle < 0 || angle > 90) {
            throw new Error(`Force ${index + 1}: enter an angle between 0° and 90°.`);
        }

        const globalAngle = normalizeAngle(
            axis + (side === "ccw" ? angle : -angle)
        );

        const fx = magnitude * Math.cos(radians(globalAngle));
        const fy = magnitude * Math.sin(radians(globalAngle));

        const formulas = getComponentFormula({
            magnitude,
            angle,
            axis,
            side
        });

        forces.push({
            magnitude,
            angle,
            axis,
            side,
            globalAngle,
            fx,
            fy,
            fxFormula: formulas.fxFormula,
            fyFormula: formulas.fyFormula
        });
    });

    if (forces.length < 2) {
        throw new Error("At least two forces are required.");
    }

    return forces;
}


/* ==========================================
   MAIN CALCULATION
========================================== */

function calculate() {

    try {

        const forces = getForces();

        let sumFx = 0;
        let sumFy = 0;

        forces.forEach(force => {
            sumFx += force.fx;
            sumFy += force.fy;
        });

        const resultant = Math.hypot(sumFx, sumFy);

        let direction = null;
        let referenceAngle = null;
        let quadrant = "Not defined";

        if (resultant > 0.000001) {

            direction = normalizeAngle(
                Math.atan2(sumFy, sumFx) * 180 / Math.PI
            );

            referenceAngle = Math.atan2(
                Math.abs(sumFy),
                Math.abs(sumFx)
            ) * 180 / Math.PI;

            if (sumFx > 0 && sumFy > 0) quadrant = "First quadrant";
            else if (sumFx < 0 && sumFy > 0) quadrant = "Second quadrant";
            else if (sumFx < 0 && sumFy < 0) quadrant = "Third quadrant";
            else if (sumFx > 0 && sumFy < 0) quadrant = "Fourth quadrant";
            else if (sumFx === 0) quadrant = "Along the Y-axis";
            else if (sumFy === 0) quadrant = "Along the X-axis";
        }

        drawDiagram(forces, resultant, direction);
        displaySolution(forces, sumFx, sumFy, resultant, direction, referenceAngle, quadrant);

    } catch (error) {
        showError(error.message);
    }
}


/* ==========================================
   DISPLAY NOTEBOOK-STYLE SOLUTION
========================================== */

function displaySolution(
    forces,
    sumFx,
    sumFy,
    resultant,
    direction,
    referenceAngle,
    quadrant
) {

    let givenData = "";
    let componentSteps = "";

    forces.forEach((force, index) => {

        const number = index + 1;
        const angleDirection = force.side === "ccw"
            ? "anticlockwise"
            : "clockwise";

        givenData += `
            <p>
                F${number} = ${format(force.magnitude)} N,
                θ${number} = ${format(force.angle)}° from
                ${axisName(force.axis)},
                ${angleDirection}
            </p>
        `;

        componentSteps += `
            <div class="step-box">
                <h4>Force ${number} Components</h4>

                <p>
                    Reference angle = ${format(force.angle)}°
                    from ${axisName(force.axis)}
                </p>

                <p>Horizontal component:</p>

                <div class="equation">
                    Fx${number} = ${force.fxFormula}
                </div>

                <p class="component-result">
                    Fx${number} = ${format(force.fx)} N
                </p>

                <p>Vertical component:</p>

                <div class="equation">
                    Fy${number} = ${force.fyFormula}
                </div>

                <p class="component-result">
                    Fy${number} = ${format(force.fy)} N
                </p>
            </div>
        `;
    });

    const fxExpansion = forces.map(force => {
        if (force.fx >= 0) return `+ ${format(force.fx)}`;
        return `− ${format(Math.abs(force.fx))}`;
    }).join(" ");

    const fyExpansion = forces.map(force => {
        if (force.fy >= 0) return `+ ${format(force.fy)}`;
        return `− ${format(Math.abs(force.fy))}`;
    }).join(" ");

    let directionSteps = "";

    if (direction !== null) {

        directionSteps = `
            <p>
                tan θ = |ΣFy / ΣFx|
            </p>

            <p>
                tan θ = |${format(sumFy)} / ${format(sumFx)}|
            </p>

            <p>
                θ = tan⁻¹ (${format(Math.abs(sumFy / sumFx))})
                = ${format(referenceAngle)}°
            </p>

            <p>
                Resultant lies in the <strong>${quadrant}</strong>.
            </p>

            <p>
                Direction measured anticlockwise from positive X-axis:
                <strong>${format(direction)}°</strong>
            </p>
        `;

        if (Math.abs(sumFx) < 0.000001) {
            directionSteps = `
                <p>Resultant is along the Y-axis.</p>
                <p>Direction = ${format(direction)}° from positive X-axis.</p>
            `;
        }

        if (Math.abs(sumFy) < 0.000001) {
            directionSteps = `
                <p>Resultant is along the X-axis.</p>
                <p>Direction = ${format(direction)}° from positive X-axis.</p>
            `;
        }

    } else {
        directionSteps = `
            <p>Both resultant components are zero.</p>
            <p>Resultant direction is undefined.</p>
        `;
    }

    status.textContent = "Calculation completed successfully.";

    solution.innerHTML = `

        <h3>Step 1: Given Data</h3>
        <div class="step-box">
            ${givenData}
        </div>

        <h3>Step 2: Resolve Each Force into X and Y Components</h3>
        <p>
            Resolve each force according to its reference axis
            and direction of angle measurement.
        </p>

        ${componentSteps}

        <h3>Step 3: Calculate Sum of Horizontal Components</h3>

        <p>ΣFx = Fx1 + Fx2 + Fx3 + ...</p>

        <div class="equation">
            ΣFx = ${fxExpansion}
        </div>

        <p class="component-result">
            ΣFx = ${format(sumFx)} N
        </p>

        <h3>Step 4: Calculate Sum of Vertical Components</h3>

        <p>ΣFy = Fy1 + Fy2 + Fy3 + ...</p>

        <div class="equation">
            ΣFy = ${fyExpansion}
        </div>

        <p class="component-result">
            ΣFy = ${format(sumFy)} N
        </p>

        <h3>Step 5: Calculate Resultant Force</h3>

        <p>Formula:</p>

        <div class="equation">
            R = √[(ΣFx)² + (ΣFy)²]
        </div>

        <p>
            R = √[(${format(sumFx)})² + (${format(sumFy)})²]
        </p>

        <p class="component-result">
            R = ${format(resultant)} N
        </p>

        <h3>Step 6: Calculate Direction</h3>

        ${directionSteps}

        <h3>Step 7: Final Answer</h3>

        <div class="answer">
            Resultant Force (R) = <strong>${format(resultant)} N</strong>
            <br>
            Direction = <strong>
                ${direction !== null ? `${format(direction)}°` : "Undefined"}
            </strong>
            <br>
            ΣFx = ${format(sumFx)} N
            <br>
            ΣFy = ${format(sumFy)} N
            <br>
            ${quadrant}
        </div>
    `;
}


/* ==========================================
   DRAW FORCE DIAGRAM
========================================== */

function drawDiagram(forces, resultant, direction) {

    const centerX = 230;
    const centerY = 180;

    vectors.innerHTML = "";

    const maxForce = Math.max(
        ...forces.map(force => force.magnitude),
        resultant,
        1
    );

    const scale = 125 / maxForce;

    forces.forEach((force, index) => {

        const angle = radians(force.globalAngle);
        const length = force.magnitude * scale;

        const x = centerX + length * Math.cos(angle);
        const y = centerY - length * Math.sin(angle);

        const color = colors[index % colors.length];

        const headLength = Math.min(12, length * 0.3);
        const headWidth = headLength * 0.55;

        const ux = Math.cos(angle);
        const uy = -Math.sin(angle);

        const baseX = x - headLength * ux;
        const baseY = y - headLength * uy;

        const px = -uy;
        const py = ux;

        const p1x = baseX + headWidth * px;
        const p1y = baseY + headWidth * py;

        const p2x = baseX - headWidth * px;
        const p2y = baseY - headWidth * py;

        const labelX = centerX + (length / 2) * Math.cos(angle) + 12 * Math.cos(angle + Math.PI / 2);
        const labelY = centerY - (length / 2) * Math.sin(angle) - 12 * Math.sin(angle + Math.PI / 2);

        vectors.innerHTML += `
            <line
                x1="${centerX}" y1="${centerY}"
                x2="${x}" y2="${y}"
                stroke="${color}" stroke-width="3"
                stroke-linecap="round"
            />

            <polygon
                points="${x},${y} ${p1x},${p1y} ${p2x},${p2y}"
                fill="${color}"
            />

            <text
                x="${labelX}" y="${labelY}"
                fill="${color}" font-size="13"
                font-weight="bold" text-anchor="middle"
            >
                F${index + 1}
            </text>
        `;
    });

    if (resultant > 0.000001 && direction !== null) {

        const angle = radians(direction);
        const length = resultant * scale;

        const x = centerX + length * Math.cos(angle);
        const y = centerY - length * Math.sin(angle);

        const headLength = Math.min(13, length * 0.3);
        const headWidth = headLength * 0.55;

        const ux = Math.cos(angle);
        const uy = -Math.sin(angle);

        const baseX = x - headLength * ux;
        const baseY = y - headLength * uy;

        const px = -uy;
        const py = ux;

        const p1x = baseX + headWidth * px;
        const p1y = baseY + headWidth * py;

        const p2x = baseX - headWidth * px;
        const p2y = baseY - headWidth * py;

        vectors.innerHTML += `
            <line
                x1="${centerX}" y1="${centerY}"
                x2="${x}" y2="${y}"
                stroke="#8e44ad" stroke-width="3.5"
                stroke-dasharray="7,4"
            />

            <polygon
                points="${x},${y} ${p1x},${p1y} ${p2x},${p2y}"
                fill="#8e44ad"
            />

            <text
                x="${x + 10}"
                y="${y - 10}"
                fill="#8e44ad"
                font-size="14"
                font-weight="bold"
            >
                R
            </text>
        `;
    }
}


/* ==========================================
   ERROR DISPLAY
========================================== */

function showError(message) {

    status.textContent = "Calculation could not be completed.";

    solution.innerHTML = `
        <p class="error">${message}</p>
    `;

    vectors.innerHTML = "";
}


/* ==========================================
   RESET CALCULATOR
========================================== */

function resetCalculator() {

    forceInputs.innerHTML = "";

    defaults.forEach(force => {
        addForceRowForReset(force);
    });

    updateForceNumbers();
    calculate();
}

function addForceRowForReset(force) {

    const row = document.createElement("div");
    row.className = "force-row";

    row.innerHTML = `
        <h3>Force</h3>

        <div class="field">
            <label>Magnitude of Force (N)</label>
            <input type="number" class="force-value"
                value="${force.force}" min="0" step="any">
        </div>

        <div class="field">
            <label>Angle (degrees)</label>
            <input type="number" class="force-angle"
                value="${force.angle}" min="0" max="90" step="any">
        </div>

        <div class="field">
            <label>Angle measured from</label>
            <select class="reference-axis">
                <option value="0" ${force.axis === 0 ? "selected" : ""}>Positive X-axis (+X)</option>
                <option value="90" ${force.axis === 90 ? "selected" : ""}>Positive Y-axis (+Y)</option>
                <option value="180" ${force.axis === 180 ? "selected" : ""}>Negative X-axis (-X)</option>
                <option value="270" ${force.axis === 270 ? "selected" : ""}>Negative Y-axis (-Y)</option>
            </select>
        </div>

        <div class="field">
            <label>Angle direction</label>
            <select class="angle-side">
                <option value="ccw" ${force.side === "ccw" ? "selected" : ""}>Anticlockwise</option>
                <option value="cw" ${force.side === "cw" ? "selected" : ""}>Clockwise</option>
            </select>
        </div>
    `;

    forceInputs.appendChild(row);
}


/* ==========================================
   BUTTON EVENTS
========================================== */

addForceBtn.addEventListener("click", () => {
    addForce();
});

solveBtn.addEventListener("click", calculate);

resetBtn.addEventListener("click", resetCalculator);


/* REMOVE FORCE EVENT */

forceInputs.addEventListener("click", function(event) {

    if (event.target.classList.contains("remove-btn")) {

        const rows = forceInputs.querySelectorAll(".force-row");

        if (rows.length <= 2) {
            alert("At least two forces are required.");
            return;
        }

        event.target.closest(".force-row").remove();

        updateForceNumbers();
        calculate();
    }
});


/* AUTOMATIC RECALCULATION */

forceInputs.addEventListener("input", calculate);
forceInputs.addEventListener("change", calculate);


/* INITIAL CALCULATION */

calculate();
