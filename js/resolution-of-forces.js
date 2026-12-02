
// ==========================================
// MECH SOLVER - RESOLUTION OF FORCES
// Updated Numerical Calculation Engine
// ==========================================

const forceInput = document.getElementById("force");
const forceAngleInput = document.getElementById("forceAngle");
const angleUInput = document.getElementById("angleU");
const angleVInput = document.getElementById("angleV");

const solveBtn = document.getElementById("solveBtn");
const resetBtn = document.getElementById("resetBtn");

const solution = document.getElementById("solution");
const status = document.getElementById("status");
const vectors = document.getElementById("vectors");

const defaults = {
    force: 60,
    forceAngle: 0,
    angleU: 30,
    angleV: -30
};

// Convert degrees into radians
function radians(degrees) {
    return degrees * Math.PI / 180;
}

// Format numerical answers
function format(value) {
    const rounded = Math.abs(value) < 0.005 ? 0 : value;
    return rounded.toFixed(2);
}

// Normalize an angle between 0 and 360 degrees
function normalizeAngle(angle) {
    return ((angle % 360) + 360) % 360;
}

// Calculate the smallest angle between two axes
function getAxisSeparation(angle1, angle2) {

    let difference = Math.abs(
        normalizeAngle(angle2 - angle1)
    );

    if (difference > 180) {
        difference = 360 - difference;
    }

    return Math.min(difference, 180 - difference);
}

// ==========================================
// MAIN CALCULATION
// ==========================================

function calculate() {

    const F = Number(forceInput.value);
    const thetaF = Number(forceAngleInput.value);
    const thetaU = Number(angleUInput.value);
    const thetaV = Number(angleVInput.value);

    const inputs = [
        forceInput,
        forceAngleInput,
        angleUInput,
        angleVInput
    ];

    if (inputs.some(input => input.value.trim() === "")) {
        showError("Please enter all numerical values.");
        return;
    }

    const values = [F, thetaF, thetaU, thetaV];

    if (values.some(value => !Number.isFinite(value))) {
        showError("Please enter valid numerical values.");
        return;
    }

    if (F <= 0) {
        showError("Force magnitude must be greater than zero.");
        return;
    }

    // Calculate angle difference

    const angleDifference = thetaV - thetaU;

    const denominator = Math.sin(
        radians(angleDifference)
    );

    const separation = getAxisSeparation(thetaU, thetaV);

    // Check parallel or opposite axes

    if (Math.abs(denominator) < 0.000001) {

        vectors.innerHTML = "";

        showError(
            "The two axes are parallel or opposite. " +
            "A unique resolution is not possible."
        );

        return;
    }

    // ======================================
    // STEP 1: CALCULATE COMPONENTS
    // ======================================

    const componentU =
        F * Math.sin(radians(thetaV - thetaF))
        / denominator;

    const componentV =
        F * Math.sin(radians(thetaF - thetaU))
        / denominator;

    // ======================================
    // STEP 2: VERIFY COMPONENTS
    // ======================================

    const originalX =
        F * Math.cos(radians(thetaF));

    const originalY =
        F * Math.sin(radians(thetaF));

    const calculatedX =
        componentU * Math.cos(radians(thetaU)) +
        componentV * Math.cos(radians(thetaV));

    const calculatedY =
        componentU * Math.sin(radians(thetaU)) +
        componentV * Math.sin(radians(thetaV));

    const error = Math.hypot(
        originalX - calculatedX,
        originalY - calculatedY
    );

    // ======================================
    // STEP 3: DRAW DIAGRAM
    // ======================================

    drawDiagram(
        F,
        thetaF,
        componentU,
        thetaU,
        componentV,
        thetaV
    );

    // ======================================
    // STEP 4: WARNINGS
    // ======================================

    let warning = "";

    if (separation < 5) {

        warning = `
            <div style="
                background:#fff4e5;
                border-left:4px solid #e58b29;
                padding:14px;
                margin-top:18px;
                border-radius:6px;
                color:#805019;
            ">
                <strong>Warning: Nearly parallel axes!</strong>
                <p>
                    The angle between the two axes is
                    ${format(separation)}°.
                </p>
                <p>
                    This can produce very large components
                    acting in opposite directions. Small input
                    or rounding errors may cause significant
                    changes in the answers.
                </p>
            </div>
        `;
    }

    // ======================================
    // STEP 5: DISPLAY COMPLETE SOLUTION
    // ======================================

    status.textContent =
        "Calculation completed successfully.";

    solution.innerHTML = `

        <h3>Step 1: Given Data</h3>

        <p>Magnitude of force (F) = ${format(F)} N</p>

        <p>Force angle (θF) = ${format(thetaF)}°</p>

        <p>Direction of axis U (θU) = ${format(thetaU)}°</p>

        <p>Direction of axis V (θV) = ${format(thetaV)}°</p>

        <p>Angle between axes = ${format(separation)}°</p>

        ${warning}

        <h3>Step 2: Formula</h3>

        <p>Using the sine rule for oblique resolution:</p>

        <p>
            Fu = F × sin(θV - θF) / sin(θV - θU)
        </p>

        <p>
            Fv = F × sin(θF - θU) / sin(θV - θU)
        </p>

        <h3>Step 3: Calculate Component U</h3>

        <p>
            Fu = ${format(F)} × sin(${format(thetaV)}° -
            ${format(thetaF)}°) /
            sin(${format(thetaV)}° - ${format(thetaU)}°)
        </p>

        <p>
            Fu = ${format(F)} ×
            ${format(Math.sin(radians(thetaV - thetaF)))}
            / ${format(denominator)}
        </p>

        <p><strong>Fu = ${format(componentU)} N</strong></p>

        <p>
            Direction:
            ${componentU >= 0
                ? "Along the positive U axis."
                : "Opposite to the positive U axis."}
        </p>

        <h3>Step 4: Calculate Component V</h3>

        <p>
            Fv = ${format(F)} × sin(${format(thetaF)}° -
            ${format(thetaU)}°) /
            sin(${format(thetaV)}° - ${format(thetaU)}°)
        </p>

        <p>
            Fv = ${format(F)} ×
            ${format(Math.sin(radians(thetaF - thetaU)))}
            / ${format(denominator)}
        </p>

        <p><strong>Fv = ${format(componentV)} N</strong></p>

        <p>
            Direction:
            ${componentV >= 0
                ? "Along the positive V axis."
                : "Opposite to the positive V axis."}
        </p>

        <h3>Step 5: Verification</h3>

        <p>
            Original horizontal component (Fx) =
            ${format(originalX)} N
        </p>

        <p>
            Reconstructed horizontal component =
            ${format(calculatedX)} N
        </p>

        <p>
            Original vertical component (Fy) =
            ${format(originalY)} N
        </p>

        <p>
            Reconstructed vertical component =
            ${format(calculatedY)} N
        </p>

        <p>
            Verification error = ${format(error)} N
        </p>

        <p style="color:#249b68;font-weight:bold;">
            ${error < 0.000001
                ? "Verification successful! The components reproduce the original force."
                : "Check the numerical precision of the result."}
        </p>

        <h3>Step 6: Final Answer</h3>

        <div class="answer">

            Component along U = ${format(componentU)} N

            <br>

            Component along V = ${format(componentV)} N

            <br><br>

            ${componentU < 0 || componentV < 0
                ? "Negative values indicate components acting opposite to their positive axis directions."
                : "Both components act along their positive axis directions."}

        </div>

    `;
}

// ==========================================
// ERROR DISPLAY
// ==========================================

function showError(message) {

    status.textContent = "Calculation could not be completed.";

    solution.innerHTML = `
        <p class="error">${message}</p>
    `;

    vectors.innerHTML = "";
}

// ==========================================
// AUTOMATIC FORCE DIAGRAM
// ==========================================

function drawDiagram(
    F,
    thetaF,
    Fu,
    thetaU,
    Fv,
    thetaV
) {

    const centerX = 230;
    const centerY = 165;

    // Scale all vectors proportionally.
    // Negative components automatically point
    // in the opposite direction.

    const maxValue = Math.max(
        Math.abs(F),
        Math.abs(Fu),
        Math.abs(Fv)
    );

    const scale = 110 / maxValue;

    function drawVector(
        magnitude,
        angle,
        color,
        marker,
        label
    ) {

        const length = magnitude * scale;

        const actualAngle = radians(angle);

        const x =
            centerX + length * Math.cos(actualAngle);

        const y =
            centerY - length * Math.sin(actualAngle);

        const midX = (centerX + x) / 2;
        const midY = (centerY + y) / 2;

        // Label offset according to vector direction

        const labelX =
            midX + 9 * Math.cos(actualAngle + Math.PI / 2);

        const labelY =
            midY - 9 * Math.sin(actualAngle + Math.PI / 2);

        return `

            <line
                x1="${centerX}"
                y1="${centerY}"
                x2="${x}"
                y2="${y}"
                stroke="${color}"
                stroke-width="3.5"
                stroke-linecap="round"
                marker-end="url(#${marker})"
            />

            <text
                x="${labelX}"
                y="${labelY}"
                fill="${color}"
                font-size="14"
                font-weight="bold"
                text-anchor="middle"
            >
                ${label}
            </text>

        `;
    }

    vectors.innerHTML =

        drawVector(
            F,
            thetaF,
            "#159bd0",
            "arrowBlue",
            "F"
        ) +

        drawVector(
            Fu,
            thetaU,
            "#e58b29",
            "arrowOrange",
            "Fu"
        ) +

        drawVector(
            Fv,
            thetaV,
            "#249b68",
            "arrowGreen",
            "Fv"
        );
}

// ==========================================
// RESET CALCULATOR
// ==========================================

function resetCalculator() {

    forceInput.value = defaults.force;

    forceAngleInput.value = defaults.forceAngle;

    angleUInput.value = defaults.angleU;

    angleVInput.value = defaults.angleV;

    calculate();
}

// ==========================================
// BUTTON EVENTS
// ==========================================

solveBtn.addEventListener("click", calculate);

resetBtn.addEventListener("click", resetCalculator);

// Automatically recalculate when values change

[
    forceInput,
    forceAngleInput,
    angleUInput,
    angleVInput
].forEach(input => {

    input.addEventListener("input", calculate);

});

// Initial calculation

calculate();
