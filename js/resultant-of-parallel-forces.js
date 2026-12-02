
const forceList = document.getElementById("forceList");
const addForceBtn = document.getElementById("addForceBtn");
const calculateBtn = document.getElementById("calculateBtn");
const resetBtn = document.getElementById("resetBtn");
const errorMessage = document.getElementById("errorMessage");
const resultSection = document.getElementById("resultSection");
const forceDiagram = document.getElementById("forceDiagram");

let forceCount = 0;

// Add a new force input row
function addForce(magnitude = "", position = "", direction = "up") {
    forceCount++;

    const row = document.createElement("div");
    row.className = "force-row";

    row.innerHTML = `
        <div class="force-row-header">
            <h3>Force F${forceCount}</h3>
            <button type="button" class="remove-btn">Remove</button>
        </div>

        <div class="input-grid">
            <div class="form-group">
                <label>Magnitude (N)</label>
                <input type="number" class="force-magnitude"
                    min="0" step="any" placeholder="Enter force"
                    value="${magnitude}" required>
            </div>

            <div class="form-group">
                <label>Position from O (m)</label>
                <input type="number" class="force-position"
                    step="any" placeholder="e.g. 2 or -2"
                    value="${position}" required>
            </div>

            <div class="form-group">
                <label>Direction</label>
                <select class="force-direction">
                    <option value="up" ${direction === "up" ? "selected" : ""}>
                        Upward (+)
                    </option>
                    <option value="down" ${direction === "down" ? "selected" : ""}>
                        Downward (-)
                    </option>
                </select>
            </div>
        </div>
    `;

    row.querySelector(".remove-btn").addEventListener("click", () => {
        if (forceList.children.length <= 2) {
            showError("At least two forces are required.");
            return;
        }

        row.remove();
        updateForceNumbers();
        clearResults();
    });

    forceList.appendChild(row);
    updateForceNumbers();
    clearResults();
}

// Keep force labels in correct order after removing a row
function updateForceNumbers() {
    const rows = forceList.querySelectorAll(".force-row");

    rows.forEach((row, index) => {
        row.querySelector("h3").textContent = `Force F${index + 1}`;
    });
}

// Display error message
function showError(message) {
    errorMessage.textContent = message;
}

// Clear old calculation results
function clearResults() {
    errorMessage.textContent = "";
    resultSection.hidden = true;
    drawDiagram([]);
}

// Read and validate all entered forces
function getForces() {
    const rows = forceList.querySelectorAll(".force-row");
    const forces = [];

    if (rows.length < 2) {
        throw new Error("Please enter at least two forces.");
    }

    rows.forEach((row, index) => {
        const magnitudeInput = row.querySelector(".force-magnitude");
        const positionInput = row.querySelector(".force-position");
        const directionInput = row.querySelector(".force-direction");

        const magnitudeText = magnitudeInput.value.trim();
        const positionText = positionInput.value.trim();

        if (magnitudeText === "" || positionText === "") {
            throw new Error(`Please complete all values for Force F${index + 1}.`);
        }

        const magnitude = Number(magnitudeText);
        const position = Number(positionText);

        if (!Number.isFinite(magnitude) || magnitude <= 0) {
            throw new Error(`Force F${index + 1} must have a magnitude greater than zero.`);
        }

        if (!Number.isFinite(position)) {
            throw new Error(`Enter a valid position for Force F${index + 1}.`);
        }

        const direction = directionInput.value;
        const signedForce = direction === "up" ? magnitude : -magnitude;

        forces.push({
            name: `F${index + 1}`,
            magnitude,
            position,
            direction,
            signedForce
        });
    });

    return forces;
}

// Format numbers neatly
function formatNumber(value, decimalPlaces = 3) {
    if (Math.abs(value) < 0.0000001) {
        return "0";
    }

    return Number(value.toFixed(decimalPlaces)).toString();
}

// Calculate resultant and display the solution
function calculateResultant() {
    try {
        errorMessage.textContent = "";

        const forces = getForces();

        // Step 1: Algebraic sum of vertical forces
        const resultant = forces.reduce(
            (sum, force) => sum + force.signedForce,
            0
        );

        // Step 2: Sum of moments about O
        // Upward force is positive; downward force is negative.
        // Positive x is right; counterclockwise moment is positive.
        const totalMoment = forces.reduce(
            (sum, force) => sum + force.position * force.signedForce,
            0
        );

        const tolerance = 0.0000001;

        let resultantPosition = null;
        let systemType = "";

        if (Math.abs(resultant) > tolerance) {
            resultantPosition = totalMoment / resultant;
            systemType = "single resultant force";
        } else if (Math.abs(totalMoment) > tolerance) {
            systemType = "pure couple";
        } else {
            systemType = "equilibrium";
        }

        displaySolution(
            forces,
            resultant,
            totalMoment,
            resultantPosition,
            systemType
        );

        drawDiagram(forces, resultant, resultantPosition, systemType);

        resultSection.hidden = false;
        resultSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {
        showError(error.message);
    }
}

// Display complete step-by-step solution
function displaySolution(
    forces,
    resultant,
    totalMoment,
    resultantPosition,
    systemType
) {
    const summary = document.getElementById("summary");
    const forceCalculation = document.getElementById("forceCalculation");
    const momentCalculation = document.getElementById("momentCalculation");
    const positionCalculation = document.getElementById("positionCalculation");
    const finalConclusion = document.getElementById("finalConclusion");

    let directionText = "";

    if (resultant > 0) {
        directionText = "Upward";
    } else if (resultant < 0) {
        directionText = "Downward";
    } else {
        directionText = "Zero";
    }

    let positionText = "";

    if (resultantPosition !== null) {
        if (resultantPosition > 0) {
            positionText = `${formatNumber(resultantPosition)} m to the right of O`;
        } else if (resultantPosition < 0) {
            positionText = `${formatNumber(Math.abs(resultantPosition))} m to the left of O`;
        } else {
            positionText = "At reference point O";
        }
    } else {
        positionText = "No single finite position";
    }

    summary.innerHTML = `
        <div class="summary-item">
            <span>Resultant Magnitude</span>
            <strong>${formatNumber(Math.abs(resultant))} N</strong>
        </div>

        <div class="summary-item">
            <span>Resultant Direction</span>
            <strong>${directionText}</strong>
        </div>

        <div class="summary-item">
            <span>Resultant Position</span>
            <strong>${positionText}</strong>
        </div>
    `;

    // Step 1: Sum of forces
    const forceTerms = forces.map(force => {
        const sign = force.signedForce >= 0 ? "+" : "-";
        return `${sign} ${formatNumber(force.magnitude)} N`;
    });

    let forceExpression = forceTerms.join(" ");

    if (forceExpression.startsWith("+ ")) {
        forceExpression = forceExpression.substring(2);
    }

    forceCalculation.innerHTML = `
        <p><strong>Sign convention:</strong> Upward forces are positive (+), downward forces are negative (-).</p>
        <p>ΣFy = ${forceExpression}</p>
        <p><strong>ΣFy = ${formatNumber(resultant)} N</strong></p>
        <p>Therefore, resultant magnitude = ${formatNumber(Math.abs(resultant))} N (${directionText}).</p>
    `;

    // Step 2: Sum of moments
    const momentLines = forces.map(force => {
        const moment = force.position * force.signedForce;

        return `
            <p>
                M${force.name} = x × F
                = ${formatNumber(force.position)} × (${formatNumber(force.signedForce)})
                = ${formatNumber(moment)} N·m
            </p>
        `;
    }).join("");

    momentCalculation.innerHTML = `
        <p><strong>Sign convention:</strong> Counterclockwise moment is positive (+), clockwise moment is negative (-).</p>
        ${momentLines}
        <p><strong>ΣMO = ${formatNumber(totalMoment)} N·m</strong></p>
    `;

    // Step 3: Position of resultant
    if (systemType === "single resultant force") {
        positionCalculation.innerHTML = `
            <p>Taking moments about point O:</p>
            <p>MO = R × xR</p>
            <p>xR = MO / R</p>
            <p>xR = ${formatNumber(totalMoment)} / ${formatNumber(resultant)}</p>
            <p><strong>xR = ${formatNumber(resultantPosition)} m</strong></p>
            <p>The resultant acts ${positionText.toLowerCase()}.</p>
        `;

        finalConclusion.textContent =
            `Final Answer: The resultant force is ${formatNumber(Math.abs(resultant))} N acting ${directionText.toLowerCase()}, at ${positionText.toLowerCase()}.`;

    } else if (systemType === "pure couple") {
        positionCalculation.innerHTML = `
            <p>ΣFy = 0 N</p>
            <p>ΣMO = ${formatNumber(totalMoment)} N·m</p>
            <p>Since the resultant force is zero but the net moment is not zero, the system forms a pure couple.</p>
            <p><strong>Couple moment = ${formatNumber(Math.abs(totalMoment))} N·m</strong></p>
        `;

        const coupleDirection = totalMoment > 0 ? "counterclockwise" : "clockwise";

        finalConclusion.textContent =
            `Final Answer: The system is equivalent to a pure couple of ${formatNumber(Math.abs(totalMoment))} N·m acting ${coupleDirection}. There is no single finite resultant force position.`;

    } else {
        positionCalculation.innerHTML = `
            <p>ΣFy = 0 N</p>
            <p>ΣMO = 0 N·m</p>
            <p>Both the resultant force and the resultant moment are zero.</p>
            <p><strong>The system is in equilibrium.</strong></p>
        `;

        finalConclusion.textContent =
            "Final Answer: The system is in equilibrium because both the algebraic sum of vertical forces and the sum of moments about O are zero.";
    }
}

// Draw vertical force arrows and resultant using SVG
function drawDiagram(forces, resultant = null, resultantPosition = null, systemType = "") {
    const width = 800;
    const height = 360;
    const centerY = 190;
    const leftPadding = 75;
    const rightPadding = 75;
    const axisWidth = width - leftPadding - rightPadding;

    if (!forces || forces.length === 0) {
        forceDiagram.innerHTML = `
            <text x="400" y="180" text-anchor="middle" fill="#64748b">
                Force diagram will appear here
            </text>
        `;
        return;
    }

    const positions = forces.map(force => force.position);

    if (resultantPosition !== null && Number.isFinite(resultantPosition)) {
        positions.push(resultantPosition);
    }

    let minPosition = Math.min(0, ...positions);
    let maxPosition = Math.max(0, ...positions);

    if (minPosition === maxPosition) {
        minPosition -= 1;
        maxPosition += 1;
    }

    const positionRange = maxPosition - minPosition;
    const extraSpace = positionRange * 0.15;

    minPosition -= extraSpace;
    maxPosition += extraSpace;

    function xCoordinate(position) {
        return leftPadding +
            ((position - minPosition) / (maxPosition - minPosition)) * axisWidth;
    }

    const maxForce = Math.max(
        ...forces.map(force => force.magnitude),
        Math.abs(resultant || 0),
        1
    );

    function arrowLength(magnitude) {
        return 35 + (magnitude / maxForce) * 95;
    }

    let svg = `
        <defs>
            <marker id="arrowUp" markerWidth="10" markerHeight="10"
                refX="5" refY="5" orient="auto">
                <path d="M 0 10 L 5 0 L 10 10 Z" fill="#159c65"/>
            </marker>

            <marker id="arrowDown" markerWidth="10" markerHeight="10"
                refX="5" refY="5" orient="auto">
                <path d="M 0 0 L 5 10 L 10 0 Z" fill="#e05252"/>
            </marker>

            <marker id="arrowResult" markerWidth="10" markerHeight="10"
                refX="5" refY="5" orient="auto">
                <path d="M 0 10 L 5 0 L 10 10 Z" fill="#1677d2"/>
            </marker>
        </defs>

        <line x1="${leftPadding - 20}" y1="${centerY}"
            x2="${width - rightPadding + 20}" y2="${centerY}"
            stroke="#475569" stroke-width="2"/>

        <text x="${width - rightPadding + 25}" y="${centerY + 5}"
            fill="#475569" font-size="13">X</text>

        <line x1="${xCoordinate(0)}" y1="${centerY - 140}"
            x2="${xCoordinate(0)}" y2="${centerY + 145}"
            stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="5 5"/>

        <text x="${xCoordinate(0)}" y="${centerY + 165}"
            text-anchor="middle" fill="#334155" font-size="14">O (0 m)</text>
    `;

    // Draw each applied force
    forces.forEach((force, index) => {
        const x = xCoordinate(force.position);
        const length = arrowLength(force.magnitude);
        const color = force.direction === "up" ? "#159c65" : "#e05252";

        const startY = force.direction === "up"
            ? centerY + 5
            : centerY - 5;

        const endY = force.direction === "up"
            ? centerY - length
            : centerY + length;

        const marker = force.direction === "up"
            ? "url(#arrowUp)"
            : "url(#arrowDown)";

        svg += `
            <line x1="${x}" y1="${startY}" x2="${x}" y2="${endY}"
                stroke="${color}" stroke-width="3"
                marker-end="${marker}"/>

            <text x="${x}" y="${force.direction === "up" ? endY - 14 : endY + 22}"
                text-anchor="middle" fill="${color}"
                font-size="14" font-weight="bold">
                F${index + 1} = ${formatNumber(force.magnitude)} N
            </text>

            <text x="${x}" y="${centerY + 28}"
                text-anchor="middle" fill="#475569" font-size="12">
                ${formatNumber(force.position)} m
            </text>
        `;
    });

    // Draw resultant if there is a single resultant force
    if (systemType === "single resultant force") {
        const x = xCoordinate(resultantPosition);
        const length = arrowLength(Math.abs(resultant));
        const isUpward = resultant > 0;

        const startY = isUpward ? centerY + 5 : centerY - 5;
        const endY = isUpward ? centerY - length : centerY + length;

        svg += `
            <line x1="${x}" y1="${startY}" x2="${x}" y2="${endY}"
                stroke="#1677d2" stroke-width="5"
                marker-end="${isUpward ? "url(#arrowResult)" : "url(#arrowDown)"}"/>

            <text x="${x}" y="${isUpward ? endY - 14 : endY + 22}"
                text-anchor="middle" fill="#1677d2"
                font-size="15" font-weight="bold">
                R = ${formatNumber(Math.abs(resultant))} N
            </text>

            <text x="${x}" y="${centerY + 48}"
                text-anchor="middle" fill="#1677d2" font-size="12">
                xR = ${formatNumber(resultantPosition)} m
            </text>
        `;
    }

    if (systemType === "pure couple") {
        svg += `
            <text x="400" y="30" text-anchor="middle"
                fill="#1677d2" font-size="15" font-weight="bold">
                Pure Couple: ${formatNumber(Math.abs(resultant))} N resultant force is zero
            </text>
        `;
    }

    forceDiagram.innerHTML = svg;
}

// Reset to default example
function resetCalculator() {
    forceList.innerHTML = "";
    forceCount = 0;

    addForce(50, 0, "up");
    addForce(30, 2, "up");

    clearResults();
}

// Button events
addForceBtn.addEventListener("click", () => {
    if (forceList.children.length >= 10) {
        showError("You can add a maximum of 10 forces.");
        return;
    }

    addForce();
    errorMessage.textContent = "";
});

calculateBtn.addEventListener("click", calculateResultant);
resetBtn.addEventListener("click", resetCalculator);

// Initial example
resetCalculator();
