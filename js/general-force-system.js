
const forceInputs = document.getElementById("forceInputs");
const addForceBtn = document.getElementById("addForceBtn");
const calculateBtn = document.getElementById("calculateBtn");
const resetBtn = document.getElementById("resetBtn");
const errorMessage = document.getElementById("errorMessage");
const resultContent = document.getElementById("resultContent");
const forceDiagram = document.getElementById("forceDiagram");

const MAX_FORCES = 10;

function createForceRow(number, values = {}) {
    const row = document.createElement("div");
    row.className = "force-row";

    row.innerHTML = `
        <span class="force-name">F${number}</span>

        <input type="number" step="any" class="force-magnitude"
            placeholder="N" value="${values.magnitude ?? ""}">

        <input type="number" step="any" class="force-angle"
            placeholder="°" value="${values.angle ?? ""}">

        <input type="number" step="any" class="force-x"
            placeholder="m" value="${values.x ?? ""}">

        <input type="number" step="any" class="force-y"
            placeholder="m" value="${values.y ?? ""}">

        <button type="button" class="remove-btn" title="Remove force">×</button>
    `;

    row.querySelector(".remove-btn").addEventListener("click", function () {
        if (forceInputs.children.length <= 1) {
            showError("At least one force is required.");
            return;
        }

        row.remove();
        updateForceNumbers();
        clearResult();
        updateAddButton();
    });

    row.querySelectorAll("input").forEach(input => {
        input.addEventListener("input", clearError);
    });

    forceInputs.appendChild(row);
    updateForceNumbers();
    updateAddButton();
}

function updateForceNumbers() {
    const rows = forceInputs.querySelectorAll(".force-row");

    rows.forEach((row, index) => {
        row.querySelector(".force-name").textContent = `F${index + 1}`;
    });
}

function updateAddButton() {
    addForceBtn.disabled = forceInputs.children.length >= MAX_FORCES;
}

function showError(message) {
    errorMessage.textContent = message;
}

function clearError() {
    errorMessage.textContent = "";
}

function clearResult() {
    resultContent.innerHTML = `
        <p class="placeholder">
            Enter the force details and click Calculate Result to see the complete solution.
        </p>
    `;
}

function getForces() {
    const rows = forceInputs.querySelectorAll(".force-row");
    const forces = [];

    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];

        const magnitudeInput = row.querySelector(".force-magnitude");
        const angleInput = row.querySelector(".force-angle");
        const xInput = row.querySelector(".force-x");
        const yInput = row.querySelector(".force-y");

        const values = [
            magnitudeInput.value,
            angleInput.value,
            xInput.value,
            yInput.value
        ];

        if (values.some(value => value.trim() === "")) {
            throw new Error(`Please fill in all four values for Force ${i + 1}.`);
        }

        const F = Number(magnitudeInput.value);
        const angle = Number(angleInput.value);
        const x = Number(xInput.value);
        const y = Number(yInput.value);

        if (![F, angle, x, y].every(Number.isFinite)) {
            throw new Error(`Invalid value entered for Force ${i + 1}.`);
        }

        if (F <= 0) {
            throw new Error(`Force ${i + 1} magnitude must be greater than zero.`);
        }

        const radians = angle * Math.PI / 180;

        const Fx = F * Math.cos(radians);
        const Fy = F * Math.sin(radians);

        // Moment about origin O: M = xFy - yFx
        const moment = x * Fy - y * Fx;

        forces.push({
            number: i + 1,
            F,
            angle,
            x,
            y,
            Fx,
            Fy,
            moment
        });
    }

    return forces;
}

function formatNumber(value) {
    if (Math.abs(value) < 0.0000001) {
        value = 0;
    }

    return Number(value.toFixed(3)).toString();
}

function calculateResult() {
    clearError();

    try {
        const forces = getForces();

        let sumFx = 0;
        let sumFy = 0;
        let sumMoment = 0;

        forces.forEach(force => {
            sumFx += force.Fx;
            sumFy += force.Fy;
            sumMoment += force.moment;
        });

        const R = Math.sqrt(sumFx * sumFx + sumFy * sumFy);

        let direction = Math.atan2(sumFy, sumFx) * 180 / Math.PI;

        if (direction < 0) {
            direction += 360;
        }

        const tolerance = 0.000001;
        const noResultantForce = R < tolerance;
        const noMoment = Math.abs(sumMoment) < tolerance;

        displaySolution(forces, sumFx, sumFy, R, direction, sumMoment,
            noResultantForce, noMoment);

        drawDiagram(forces, sumFx, sumFy, R);

    } catch (error) {
        showError(error.message);
    }
}

function displaySolution(forces, sumFx, sumFy, R, direction,
    sumMoment, noResultantForce, noMoment) {

    let html = "";

    html += `
        <div class="solution-block">
            <h3>Step 1: Resolve Each Force into Components</h3>
            <p>
                Horizontal component: Fx = F cos θ<br>
                Vertical component: Fy = F sin θ
            </p>
        </div>
    `;

    forces.forEach(force => {
        html += `
            <div class="solution-block">
                <h3>Force ${force.number}</h3>
                <p>
                    Given: F = ${formatNumber(force.F)} N,
                    θ = ${formatNumber(force.angle)}°<br>
                    Point of application: x = ${formatNumber(force.x)} m,
                    y = ${formatNumber(force.y)} m
                </p>
                <p>
                    Fx = ${formatNumber(force.F)} × cos(${formatNumber(force.angle)}°)
                    = <strong>${formatNumber(force.Fx)} N</strong><br>

                    Fy = ${formatNumber(force.F)} × sin(${formatNumber(force.angle)}°)
                    = <strong>${formatNumber(force.Fy)} N</strong>
                </p>
                <p>
                    Moment about O = xFy − yFx<br>
                    = (${formatNumber(force.x)} × ${formatNumber(force.Fy)})
                    − (${formatNumber(force.y)} × ${formatNumber(force.Fx)})<br>
                    = <strong>${formatNumber(force.moment)} N·m</strong>
                </p>
            </div>
        `;
    });

    html += `
        <div class="solution-block">
            <h3>Step 2: Calculate Sum of Horizontal Components</h3>
            <p>
                ΣFx = ${forces.map(f => formatNumber(f.Fx)).join(" + ")}<br>
                <strong>ΣFx = ${formatNumber(sumFx)} N</strong>
            </p>
        </div>

        <div class="solution-block">
            <h3>Step 3: Calculate Sum of Vertical Components</h3>
            <p>
                ΣFy = ${forces.map(f => formatNumber(f.Fy)).join(" + ")}<br>
                <strong>ΣFy = ${formatNumber(sumFy)} N</strong>
            </p>
        </div>

        <div class="solution-block">
            <h3>Step 4: Calculate Resultant Force</h3>
            <p>
                R = √[(ΣFx)² + (ΣFy)²]<br>
                R = √[(${formatNumber(sumFx)})² + (${formatNumber(sumFy)})²]<br>
                <strong>R = ${formatNumber(R)} N</strong>
            </p>
            <p>
                Direction: θR = atan2(ΣFy, ΣFx)<br>
                <strong>θR = ${formatNumber(direction)}° anticlockwise from +X-axis</strong>
            </p>
        </div>

        <div class="solution-block">
            <h3>Step 5: Calculate Total Moment About O</h3>
            <p>
                ΣM = ${forces.map(f => formatNumber(f.moment)).join(" + ")}<br>
                <strong>ΣM = ${formatNumber(sumMoment)} N·m</strong>
                (${sumMoment >= 0 ? "Anticlockwise" : "Clockwise"})
            </p>
        </div>
    `;

    let explanation = "";

    if (noResultantForce && noMoment) {
        explanation = "The system is in equilibrium because both the resultant force and resultant moment are zero.";
    } else if (noResultantForce) {
        explanation = "The resultant force is zero, but the resultant moment is not zero. The system is equivalent to a pure couple.";
    } else {
        const distance = Math.abs(sumMoment) / R;

        explanation = `
            The system is equivalent to a resultant force of ${formatNumber(R)} N
            acting at ${formatNumber(direction)}°, together with a moment of
            ${formatNumber(sumMoment)} N·m about O.
            The perpendicular distance of the equivalent resultant's line of action
            from O is ${formatNumber(distance)} m.
        `;
    }

    html += `
        <div class="answer-box">
            <h3>Final Answer</h3>
            <p>ΣFx = ${formatNumber(sumFx)} N</p>
            <p>ΣFy = ${formatNumber(sumFy)} N</p>
            <p>Resultant Force R = ${formatNumber(R)} N</p>
            <p>Direction = ${formatNumber(direction)}°</p>
            <p>Total Moment = ${formatNumber(sumMoment)} N·m</p>
            <p style="margin-top: 12px; font-weight: normal;">${explanation}</p>
        </div>
    `;

    resultContent.innerHTML = html;
}

function drawDiagram(forces, sumFx, sumFy, R) {
    const svgNS = "http://www.w3.org/2000/svg";

    // Keep the original SVG axes and arrow definitions.
    forceDiagram.innerHTML = `
        <defs>
            <marker id="forceArrow" markerWidth="9" markerHeight="9"
                refX="7" refY="3" orient="auto">
                <path d="M0,0 L0,6 L8,3 z" fill="#e45757"></path>
            </marker>
            <marker id="resultArrow" markerWidth="10" markerHeight="10"
                refX="8" refY="3" orient="auto">
                <path d="M0,0 L0,6 L9,3 z" fill="#16865b"></path>
            </marker>
        </defs>
        <line x1="50" y1="210" x2="550" y2="210" class="axis"/>
        <line x1="300" y1="30" x2="300" y2="390" class="axis"/>
        <text x="555" y="200" class="axis-label">X</text>
        <text x="310" y="35" class="axis-label">Y</text>
        <text x="310" y="225" class="origin-label">O</text>
    `;

    // Scale the application points so they fit in the diagram.
    const allX = [0, ...forces.map(f => f.x)];
    const allY = [0, ...forces.map(f => f.y)];

    let minX = Math.min(...allX);
    let maxX = Math.max(...allX);
    let minY = Math.min(...allY);
    let maxY = Math.max(...allY);

    const rangeX = Math.max(maxX - minX, 1);
    const rangeY = Math.max(maxY - minY, 1);

    const scale = Math.min(400 / rangeX, 270 / rangeY);

    const centerX = 300 - ((minX + maxX) / 2) * scale;
    const centerY = 210 + ((minY + maxY) / 2) * scale;

    function toScreen(x, y) {
        return {
            x: centerX + x * scale,
            y: centerY - y * scale
        };
    }

    // Mark the origin.
    const origin = toScreen(0, 0);
    addCircle(origin.x, origin.y, 4, "#102b49");
    addText(origin.x + 8, origin.y + 16, "O", "#102b49");

    const maxForce = Math.max(...forces.map(f => f.F));

    forces.forEach(force => {
        const point = toScreen(force.x, force.y);

        // Force arrow length is scaled separately from position.
        const arrowLength = 45 + (force.F / maxForce) * 55;
        const radians = force.angle * Math.PI / 180;

        const endX = point.x + arrowLength * Math.cos(radians);
        const endY = point.y - arrowLength * Math.sin(radians);

        addCircle(point.x, point.y, 4, "#102b49");

        addLine(point.x, point.y, endX, endY,
            "#e45757", 3, "forceArrow");

        addText(endX + 5, endY - 7,
            `F${force.number}`, "#c83c3c");
    });

    // Draw the resultant from the origin if it is not zero.
    if (R > 0.000001) {
        const resultLength = 100;
        const angle = Math.atan2(sumFy, sumFx);

        const endX = origin.x + resultLength * Math.cos(angle);
        const endY = origin.y - resultLength * Math.sin(angle);

        addLine(origin.x, origin.y, endX, endY,
            "#16865b", 4, "resultArrow");

        addText(endX + 7, endY - 8, "R", "#16865b");
    }

    function addLine(x1, y1, x2, y2, color, width, marker) {
        const line = document.createElementNS(svgNS, "line");
        line.setAttribute("x1", x1);
        line.setAttribute("y1", y1);
        line.setAttribute("x2", x2);
        line.setAttribute("y2", y2);
        line.setAttribute("stroke", color);
        line.setAttribute("stroke-width", width);
        line.setAttribute("marker-end", `url(#${marker})`);
        line.setAttribute("stroke-linecap", "round");
        forceDiagram.appendChild(line);
    }

    function addCircle(x, y, radius, color) {
        const circle = document.createElementNS(svgNS, "circle");
        circle.setAttribute("cx", x);
        circle.setAttribute("cy", y);
        circle.setAttribute("r", radius);
        circle.setAttribute("fill", color);
        forceDiagram.appendChild(circle);
    }

    function addText(x, y, value, color) {
        const text = document.createElementNS(svgNS, "text");
        text.setAttribute("x", x);
        text.setAttribute("y", y);
        text.setAttribute("fill", color);
        text.setAttribute("font-size", "13");
        text.setAttribute("font-weight", "bold");
        text.textContent = value;
        forceDiagram.appendChild(text);
    }
}

function resetCalculator() {
    forceInputs.innerHTML = "";

    createForceRow(1, {
        magnitude: 50,
        angle: 0,
        x: 0,
        y: 0
    });

    createForceRow(2, {
        magnitude: 40,
        angle: 90,
        x: 2,
        y: 0
    });

    clearError();
    clearResult();

    forceDiagram.innerHTML = `
        <defs>
            <marker id="forceArrow" markerWidth="9" markerHeight="9"
                refX="7" refY="3" orient="auto">
                <path d="M0,0 L0,6 L8,3 z" fill="#e45757"></path>
            </marker>
            <marker id="resultArrow" markerWidth="10" markerHeight="10"
                refX="8" refY="3" orient="auto">
                <path d="M0,0 L0,6 L9,3 z" fill="#16865b"></path>
            </marker>
        </defs>
        <line x1="50" y1="210" x2="550" y2="210" class="axis"/>
        <line x1="300" y1="30" x2="300" y2="390" class="axis"/>
        <text x="555" y="200" class="axis-label">X</text>
        <text x="310" y="35" class="axis-label">Y</text>
        <text x="310" y="225" class="origin-label">O</text>
    `;
}

addForceBtn.addEventListener("click", function () {
    if (forceInputs.children.length >= MAX_FORCES) {
        showError("Maximum 10 forces are allowed.");
        return;
    }

    createForceRow(forceInputs.children.length + 1);
    clearError();
    clearResult();
});

calculateBtn.addEventListener("click", calculateResult);
resetBtn.addEventListener("click", resetCalculator);

// Load two example forces when the page opens.
resetCalculator();
