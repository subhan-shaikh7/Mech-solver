
const forceInput = document.getElementById("force");
const distanceInput = document.getElementById("distance");
const directionInput = document.getElementById("direction");

const calculateBtn = document.getElementById("calculateBtn");
const resetBtn = document.getElementById("resetBtn");

const result = document.getElementById("result");

const distanceLabel = document.getElementById("distanceLabel");
const coupleArc = document.getElementById("coupleArc");
const coupleArrow = document.getElementById("coupleArrow");


// Update diagram according to direction

function updateDiagram(direction) {

    const forceLines = document.querySelectorAll(
        "#coupleDiagram line"
    );

    const forceArrows = document.querySelectorAll(
        "#coupleDiagram polygon"
    );

    if (direction === "clockwise") {

        // Left force upward

        forceLines[1].setAttribute("y1", "235");
        forceLines[1].setAttribute("y2", "65");

        forceArrows[0].setAttribute(
            "points",
            "150,45 139,68 161,68"
        );

        // Right force downward

        forceLines[2].setAttribute("y1", "85");
        forceLines[2].setAttribute("y2", "255");

        forceArrows[1].setAttribute(
            "points",
            "350,275 339,252 361,252"
        );

        // Clockwise curved arrow

        coupleArc.setAttribute(
            "d",
            "M 205 110 A 65 65 0 1 1 295 110"
        );

        coupleArrow.setAttribute(
            "points",
            "295,110 280,107 290,123"
        );

    } else {

        // Left force downward

        forceLines[1].setAttribute("y1", "65");
        forceLines[1].setAttribute("y2", "235");

        forceArrows[0].setAttribute(
            "points",
            "150,255 139,232 161,232"
        );

        // Right force upward

        forceLines[2].setAttribute("y1", "255");
        forceLines[2].setAttribute("y2", "85");

        forceArrows[1].setAttribute(
            "points",
            "350,65 339,88 361,88"
        );

        // Anticlockwise curved arrow

        coupleArc.setAttribute(
            "d",
            "M 295 110 A 65 65 0 1 0 205 110"
        );

        coupleArrow.setAttribute(
            "points",
            "205,110 220,107 210,123"
        );
    }
}


// Change diagram when direction changes

directionInput.addEventListener("change", function () {
    updateDiagram(directionInput.value);
});


// Calculate Couple

calculateBtn.addEventListener("click", function () {

    const forceValue = forceInput.value.trim();
    const distanceValue = distanceInput.value.trim();

    const force = Number(forceValue);
    const distance = Number(distanceValue);

    const direction = directionInput.value;

    // Validate inputs

    if (
        forceValue === "" ||
        distanceValue === "" ||
        !Number.isFinite(force) ||
        !Number.isFinite(distance) ||
        force <= 0 ||
        distance <= 0
    ) {

        result.innerHTML = `
            <p style="color: #d93025;">
                Please enter valid positive values for force
                and perpendicular distance.
            </p>
        `;

        return;
    }

    // Calculate moment of couple

    const moment = force * distance;

    let directionText;
    let signedMoment;

    if (direction === "clockwise") {

        directionText = "Clockwise";
        signedMoment = -moment;

    } else {

        directionText = "Anticlockwise";
        signedMoment = moment;

    }

    // Display distance on diagram

    distanceLabel.textContent = `d = ${distance} m`;

    updateDiagram(direction);

    // Display complete solution

    result.innerHTML = `

        <h3>Step 1: Given Data</h3>

        <div class="calculation">
            Magnitude of Force (F) = ${force} N<br>
            Perpendicular Distance (d) = ${distance} m<br>
            Direction of Couple = ${directionText}
        </div>

        <h3>Step 2: Formula</h3>

        <div class="calculation">
            Moment of Couple = Force × Perpendicular Distance
            <br>
            M = F × d
        </div>

        <h3>Step 3: Substitution</h3>

        <div class="calculation">
            M = ${force} × ${distance}
            <br>
            M = ${moment.toFixed(3)} N·m
        </div>

        <h3>Step 4: Direction and Sign</h3>

        <div class="calculation">
            Anticlockwise moment is taken as positive
            and clockwise moment as negative.
            <br><br>
            Signed Moment = ${signedMoment.toFixed(3)} N·m
        </div>

        <div class="final-answer">
            Final Answer:
            <br>
            Moment of Couple = ${moment.toFixed(3)} N·m
            <br>
            Direction = ${directionText}
        </div>

    `;

});


// Reset Calculator

resetBtn.addEventListener("click", function () {

    forceInput.value = "";
    distanceInput.value = "";

    directionInput.value = "anticlockwise";

    result.innerHTML = `
        <p>
            Enter the numerical values and click
            Calculate Couple to see the solution.
        </p>
    `;

    distanceLabel.textContent = "Distance (d)";

    updateDiagram("anticlockwise");

});


// Set initial diagram direction

updateDiagram(directionInput.value);
