
const forceInput = document.getElementById("force");
const angleInput = document.getElementById("angle");
const xInput = document.getElementById("xPosition");
const yInput = document.getElementById("yPosition");

const calculateBtn = document.getElementById("calculateBtn");
const resetBtn = document.getElementById("resetBtn");

const result = document.getElementById("result");

// Diagram elements

const fxLine = document.getElementById("fxLine");
const fyLine = document.getElementById("fyLine");
const resultantLine = document.getElementById("resultantLine");

const fxLabel = document.getElementById("fxLabel");
const fyLabel = document.getElementById("fyLabel");
const resultantLabel = document.getElementById("resultantLabel");

const positionLabel = document.getElementById("positionLabel");


// Format numbers

function formatNumber(value) {
    if (Math.abs(value) < 0.0000001) {
        return "0";
    }

    return Number(value.toFixed(4)).toString();
}


// Add positive or negative sign

function signedNumber(value) {
    if (value >= 0) {
        return `+ ${formatNumber(value)}`;
    }

    return `− ${formatNumber(Math.abs(value))}`;
}


// Update force diagram

function updateDiagram(angle) {

    const radians = angle * Math.PI / 180;

    const startX = 300;
    const startY = 150;

    const forceLength = 85;

    const endX = startX + forceLength * Math.cos(radians);
    const endY = startY - forceLength * Math.sin(radians);

    const horizontalEndX = endX;
    const horizontalEndY = startY;

    // Horizontal component

    fxLine.setAttribute("x1", startX);
    fxLine.setAttribute("y1", startY);
    fxLine.setAttribute("x2", horizontalEndX);
    fxLine.setAttribute("y2", horizontalEndY);

    // Vertical component

    fyLine.setAttribute("x1", horizontalEndX);
    fyLine.setAttribute("y1", horizontalEndY);
    fyLine.setAttribute("x2", endX);
    fyLine.setAttribute("y2", endY);

    // Resultant force

    resultantLine.setAttribute("x1", startX);
    resultantLine.setAttribute("y1", startY);
    resultantLine.setAttribute("x2", endX);
    resultantLine.setAttribute("y2", endY);

    // Position labels

    fxLabel.setAttribute(
        "x",
        (startX + horizontalEndX) / 2
    );

    fxLabel.setAttribute(
        "y",
        startY - 12
    );

    fyLabel.setAttribute(
        "x",
        endX + 8
    );

    fyLabel.setAttribute(
        "y",
        (startY + endY) / 2
    );

    resultantLabel.setAttribute(
        "x",
        endX + 8
    );

    resultantLabel.setAttribute(
        "y",
        endY - 8
    );
}


// Calculate Varignon's Theorem

calculateBtn.addEventListener("click", function () {

    const forceValue = forceInput.value.trim();
    const angleValue = angleInput.value.trim();
    const xValue = xInput.value.trim();
    const yValue = yInput.value.trim();

    const force = Number(forceValue);
    const angle = Number(angleValue);
    const x = Number(xValue);
    const y = Number(yValue);

    // Input validation

    if (
        forceValue === "" ||
        angleValue === "" ||
        xValue === "" ||
        yValue === "" ||
        !Number.isFinite(force) ||
        !Number.isFinite(angle) ||
        !Number.isFinite(x) ||
        !Number.isFinite(y) ||
        force <= 0
    ) {

        result.innerHTML = `
            <p style="color: #d93025;">
                Please enter a valid positive force and valid
                angle and coordinate values.
            </p>
        `;

        return;
    }

    // Calculate force components

    const radians = angle * Math.PI / 180;

    const Fx = force * Math.cos(radians);
    const Fy = force * Math.sin(radians);

    // Calculate individual component moments

    const momentFx = -y * Fx;
    const momentFy = x * Fy;

    // Moment using the resultant force

    const directMoment = x * Fy - y * Fx;

    // Moment using Varignon's theorem

    const varignonMoment = momentFx + momentFy;

    // Direction of moment

    let direction;

    if (directMoment > 0.0000001) {
        direction = "Anticlockwise";
    } else if (directMoment < -0.0000001) {
        direction = "Clockwise";
    } else {
        direction = "Zero moment";
    }

    // Update diagram

    updateDiagram(angle);

    positionLabel.textContent =
        `r = (${formatNumber(x)}, ${formatNumber(y)}) m`;

    // Display complete solution

    result.innerHTML = `

        <h3>Step 1: Given Data</h3>

        <div class="calculation">
            Force (F) = ${formatNumber(force)} N<br>
            Force Angle (θ) = ${formatNumber(angle)}°<br>
            Horizontal Coordinate (x) = ${formatNumber(x)} m<br>
            Vertical Coordinate (y) = ${formatNumber(y)} m
        </div>

        <h3>Step 2: Resolve the Force</h3>

        <div class="calculation">
            Fx = F cos θ<br>
            Fx = ${formatNumber(force)} × cos(${formatNumber(angle)}°)<br>
            Fx = ${formatNumber(Fx)} N
            <br><br>

            Fy = F sin θ<br>
            Fy = ${formatNumber(force)} × sin(${formatNumber(angle)}°)<br>
            Fy = ${formatNumber(Fy)} N
        </div>

        <h3>Step 3: Moment Using the Resultant Force</h3>

        <div class="calculation">
            MO = xFy − yFx
            <br><br>

            MO = (${formatNumber(x)} × ${formatNumber(Fy)})
            − (${formatNumber(y)} × ${formatNumber(Fx)})
            <br><br>

            MO = ${formatNumber(x * Fy)}
            − ${formatNumber(y * Fx)}
            <br><br>

            MO = ${formatNumber(directMoment)} N·m
        </div>

        <h3>Step 4: Moment of Horizontal Component</h3>

        <div class="calculation">
            M(Fx) = −y × Fx
            <br><br>

            M(Fx) = −(${formatNumber(y)} × ${formatNumber(Fx)})
            <br><br>

            M(Fx) = ${formatNumber(momentFx)} N·m
        </div>

        <h3>Step 5: Moment of Vertical Component</h3>

        <div class="calculation">
            M(Fy) = x × Fy
            <br><br>

            M(Fy) = ${formatNumber(x)} × ${formatNumber(Fy)}
            <br><br>

            M(Fy) = ${formatNumber(momentFy)} N·m
        </div>

        <h3>Step 6: Verification of Varignon's Theorem</h3>

        <div class="calculation">
            MO = M(Fx) + M(Fy)
            <br><br>

            MO = ${formatNumber(momentFx)}
            ${signedNumber(momentFy)}
            <br><br>

            MO = ${formatNumber(varignonMoment)} N·m
        </div>

        <div class="verification">
            <strong>Verification:</strong>
            <br>
            Moment using resultant force =
            ${formatNumber(directMoment)} N·m
            <br>

            Sum of component moments =
            ${formatNumber(varignonMoment)} N·m
            <br><br>

            Both values are equal. Therefore,
            Varignon's theorem is verified.
        </div>

        <div class="final-answer">
            Final Answer:
            <br>
            Moment about O = ${formatNumber(directMoment)} N·m
            <br>
            Direction = ${direction}
        </div>

    `;

});


// Reset Calculator

resetBtn.addEventListener("click", function () {

    forceInput.value = "";
    angleInput.value = "";
    xInput.value = "";
    yInput.value = "";

    result.innerHTML = `
        <p>
            Enter the numerical values and click
            Calculate Moment to see the solution.
        </p>
    `;

    updateDiagram(45);

    positionLabel.textContent = "Position vector r";

});


// Initial diagram

updateDiagram(45);
