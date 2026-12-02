
let forceCount = 0;

function addForce(magnitude = "", angle = "") {
    forceCount++;

    const container = document.getElementById("forceInputs");

    const row = document.createElement("div");
    row.className = "force-row";
    row.id = "force-" + forceCount;

    row.innerHTML = `
        <span class="force-name">F${forceCount}</span>

        <input type="number"
               class="force-magnitude"
               placeholder="Enter N"
               min="0"
               step="any"
               value="${magnitude}">

        <input type="number"
               class="force-angle"
               placeholder="0 - 360"
               min="0"
               max="360"
               step="any"
               value="${angle}">

        <button class="remove-btn"
                onclick="removeForce(${forceCount})">
            Remove
        </button>
    `;

    container.appendChild(row);
}

function removeForce(id) {
    const container = document.getElementById("forceInputs");

    if (container.children.length <= 1) {
        alert("At least one force is required.");
        return;
    }

    document.getElementById("force-" + id).remove();
    document.getElementById("result").innerHTML =
        "<h3>Force removed</h3><p>Click Solve Numerical to calculate again.</p>";
}

function solveForces() {

    const rows = document.querySelectorAll(".force-row");
    const result = document.getElementById("result");

    let sumFx = 0;
    let sumFy = 0;
    let solution = "";

    for (let i = 0; i < rows.length; i++) {

        const magnitude = parseFloat(
            rows[i].querySelector(".force-magnitude").value
        );

        const angle = parseFloat(
            rows[i].querySelector(".force-angle").value
        );

        if (
            !Number.isFinite(magnitude) ||
            !Number.isFinite(angle) ||
            magnitude < 0 ||
            angle < 0 ||
            angle > 360
        ) {
            result.innerHTML = `
                <h3>Invalid Input</h3>
                <p>Please enter a valid non-negative force and an angle between 0° and 360° for every row.</p>
            `;
            return;
        }

        const radians = angle * Math.PI / 180;

        const Fx = magnitude * Math.cos(radians);
        const Fy = magnitude * Math.sin(radians);

        sumFx += Fx;
        sumFy += Fy;

        solution += `
            <h4>Force ${i + 1}</h4>
            <p>Given: F${i + 1} = ${magnitude} N, θ = ${angle}°</p>
            <p>Horizontal component:</p>
            <p>Fx${i + 1} = ${magnitude} × cos(${angle}°) = ${Fx.toFixed(2)} N</p>
            <p>Vertical component:</p>
            <p>Fy${i + 1} = ${magnitude} × sin(${angle}°) = ${Fy.toFixed(2)} N</p>
        `;
    }

    const R = Math.sqrt(sumFx * sumFx + sumFy * sumFy);

    let direction = "";

    if (R < 0.000000001) {
        direction = "Undefined (resultant is zero)";
    } else {
        let theta = Math.atan2(sumFy, sumFx) * 180 / Math.PI;

        if (theta < 0) {
            theta += 360;
        }

        direction = theta.toFixed(2) + "°";
    }

    result.innerHTML = `
        <h3>Complete Step-by-Step Solution</h3>

        <h4>Step 1: Resolve Each Force</h4>
        ${solution}

        <h4>Step 2: Sum of Horizontal Components</h4>
        <p>ΣFx = ${sumFx.toFixed(2)} N</p>

        <h4>Step 3: Sum of Vertical Components</h4>
        <p>ΣFy = ${sumFy.toFixed(2)} N</p>

        <h4>Step 4: Calculate Resultant Force</h4>
        <p>Formula: R = √[(ΣFx)² + (ΣFy)²]</p>
        <p>R = √[(${sumFx.toFixed(2)})² + (${sumFy.toFixed(2)})²]</p>
        <p>R = ${R.toFixed(2)} N</p>

        <h4>Step 5: Calculate Direction</h4>
        <p>θ = atan2(ΣFy, ΣFx)</p>
        <p>θ = ${direction}</p>

        <div class="final-answer">
            Final Result:<br>
            Resultant Force = ${R.toFixed(2)} N<br>
            Direction = ${direction}
        </div>
    `;

}

addForce(10, 25);
addForce(20, 115);
addForce(15, 210);
addForce(15, 315);
