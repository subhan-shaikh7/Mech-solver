
const forceInput = document.getElementById("force");
const distanceInput = document.getElementById("distance");
const directionInput = document.getElementById("direction");

const calculateBtn = document.getElementById("calculateBtn");
const resetBtn = document.getElementById("resetBtn");

const result = document.getElementById("result");

const momentArc = document.getElementById("momentArc");
const momentArrow = document.getElementById("momentArrow");
const distanceLabel = document.getElementById("distanceLabel");


// Calculate Moment

calculateBtn.addEventListener("click", function () {

    const force = Number(forceInput.value);
    const distance = Number(distanceInput.value);

    const direction = directionInput.value;

    // Input validation

    if (
        forceInput.value.trim() === "" ||
        distanceInput.value.trim() === "" ||
        !Number.isFinite(force) ||
        !Number.isFinite(distance) ||
        force <= 0 ||
        distance <= 0
    ) {
        result.innerHTML = `
            <p style="color: #d93025;">
                Please enter a valid positive force and distance.
                Both values must be greater than zero.
            </p>
        `;
        return;
    }

    // Calculate moment

    const moment = force * distance;

    let directionText;
    let sign;

    if (direction === "clockwise") {
        directionText = "Clockwise";
        sign = "−";
    } else {
        directionText = "Anticlockwise";
        sign = "+";
    }

    // Display step-by-step solution

    result.innerHTML = `

        <h3>Step 1: Given Data</h3>

        <div class="calculation">
            Force (F) = ${force} N<br>
            Perpendicular Distance (d) = ${distance} m<br>
            Direction = ${directionText}
        </div>

        <h3>Step 2: Formula</h3>

        <div class="calculation">
            Moment (M) = Force × Perpendicular Distance
            <br>
            M = F × d
        </div>

        <h3>Step 3: Substitution</h3>

        <div class="calculation">
            M = ${force} × ${distance}
            <br>
            M = ${moment.toFixed(3)} N·m
        </div>

        <h3>Step 4: Direction of Moment</h3>

        <div class="calculation">
            ${directionText} moment
            <br>
            Using anticlockwise as positive:
            M = ${sign}${moment.toFixed(3)} N·m
        </div>

        <div class="final-answer">
            Final Answer:
            <br>
            Moment = ${moment.toFixed(3)} N·m
            <br>
            Direction = ${directionText}
        </div>

    `;

    // Update diagram label

    distanceLabel.textContent = `d = ${distance} m`;

    // Update moment arrow according to direction

    if (direction === "clockwise") {

        momentArc.setAttribute(
            "d",
            "M 105 205 A 40 40 0 1 0 155 205"
        );

        momentArrow.setAttribute(
            "points",
            "155,205 143,203 151,193"
        );

    } else {

        momentArc.setAttribute(
            "d",
            "M 105 205 A 40 40 0 1 1 155 205"
        );

        momentArrow.setAttribute(
            "points",
            "155,205 143,207 151,217"
        );
    }

});


// Reset Calculator

resetBtn.addEventListener("click", function () {

    forceInput.value = "";
    distanceInput.value = "";

    directionInput.value = "anticlockwise";

    result.innerHTML = `
        <p>
            Enter the numerical values and click
            Calculate Moment to see the solution.
        </p>
    `;

    distanceLabel.textContent = "Distance (d)";

    momentArc.setAttribute(
        "d",
        "M 105 205 A 40 40 0 1 1 155 205"
    );

    momentArrow.setAttribute(
        "points",
        "155,205 143,207 151,217"
    );

});
