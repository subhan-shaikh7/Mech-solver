
const shapeContainer = document.getElementById("shapeContainer");
const addShapeBtn = document.getElementById("addShape");
const calculateBtn = document.getElementById("calculateBtn");
const resetBtn = document.getElementById("resetBtn");
const result = document.getElementById("result");
const diagram = document.getElementById("centroidDiagram");

const MAX_SHAPES = 15;

let shapeCount = 0;

// Add a new shape row.
function addShape(type = "rectangle", size1 = "", size2 = "",
                  x = "0", y = "0", role = "positive") {

    if (shapeCount >= MAX_SHAPES) {
        alert("Maximum 15 shapes are allowed.");
        return;
    }

    const row = document.createElement("div");
    row.className = "shape-row";

    row.innerHTML = `
        <div class="shape-title">Shape</div>

        <div class="shape-fields">

            <div class="field">
                <label>Shape Type</label>
                <select class="shape-type">
                    <option value="rectangle">Rectangle</option>
                    <option value="triangle">Right Triangle</option>
                    <option value="circle">Circle</option>
                    <option value="semicircle">Semicircle</option>
                </select>
            </div>

            <div class="field dimension-one-field">
                <label class="dimension-one-label">Width</label>
                <input type="number" class="dimension-one"
                       min="0" step="any" placeholder="Enter value">
            </div>

            <div class="field dimension-two-field">
                <label class="dimension-two-label">Height</label>
                <input type="number" class="dimension-two"
                       min="0" step="any" placeholder="Enter value">
            </div>

            <div class="field">
                <label>Reference X Coordinate</label>
                <input type="number" class="position-x"
                       step="any" placeholder="Enter X">
            </div>

            <div class="field">
                <label>Reference Y Coordinate</label>
                <input type="number" class="position-y"
                       step="any" placeholder="Enter Y">
            </div>

            <div class="field">
                <label>Area Type</label>
                <select class="area-role">
                    <option value="positive">Positive Area</option>
                    <option value="negative">Negative Area / Hole</option>
                </select>
            </div>

        </div>

        <div class="shape-actions">
            <span class="shape-hint"></span>
            <button type="button" class="remove-btn">Remove Shape</button>
        </div>
    `;

    const typeSelect = row.querySelector(".shape-type");
    const dimensionOne = row.querySelector(".dimension-one");
    const dimensionTwo = row.querySelector(".dimension-two");
    const roleSelect = row.querySelector(".area-role");

    typeSelect.value = type;
    dimensionOne.value = size1;
    dimensionTwo.value = size2;
    row.querySelector(".position-x").value = x;
    row.querySelector(".position-y").value = y;
    roleSelect.value = role;

    function updateShapeFields() {
        const selectedType = typeSelect.value;
        const secondField = row.querySelector(".dimension-two-field");
        const firstLabel = row.querySelector(".dimension-one-label");
        const secondLabel = row.querySelector(".dimension-two-label");
        const hint = row.querySelector(".shape-hint");

        if (selectedType === "rectangle") {
            firstLabel.textContent = "Width";
            secondLabel.textContent = "Height";
            secondField.style.display = "block";
            hint.textContent =
                "X and Y are the bottom-left corner coordinates.";
        }

        if (selectedType === "triangle") {
            firstLabel.textContent = "Base";
            secondLabel.textContent = "Height";
            secondField.style.display = "block";
            hint.textContent =
                "Right angle is at the bottom-left corner.";
        }

        if (selectedType === "circle") {
            firstLabel.textContent = "Radius";
            secondField.style.display = "none";
            dimensionTwo.value = "";
            hint.textContent =
                "X and Y are the centre coordinates.";
        }

        if (selectedType === "semicircle") {
            firstLabel.textContent = "Radius";
            secondField.style.display = "none";
            dimensionTwo.value = "";
            hint.textContent =
                "X is the centre of the diameter and Y is its baseline. Curved side is upward.";
        }
    }

    typeSelect.addEventListener("change", updateShapeFields);

    row.querySelector(".remove-btn").addEventListener("click", () => {
        row.remove();
        updateShapeTitles();
    });

    shapeContainer.appendChild(row);

    updateShapeFields();
    updateShapeTitles();
}

function updateShapeTitles() {
    const rows = document.querySelectorAll(".shape-row");

    rows.forEach((row, index) => {
        row.querySelector(".shape-title").textContent =
            `Shape ${index + 1}`;
    });

    shapeCount = rows.length;
}

// Read and validate all shape inputs.
function getShapes() {
    const rows = document.querySelectorAll(".shape-row");

    if (rows.length === 0) {
        throw new Error("Please add at least one shape.");
    }

    const shapes = [];

    rows.forEach((row, index) => {
        const type = row.querySelector(".shape-type").value;
        const size1Input = row.querySelector(".dimension-one");
        const size2Input = row.querySelector(".dimension-two");
        const xInput = row.querySelector(".position-x");
        const yInput = row.querySelector(".position-y");
        const role = row.querySelector(".area-role").value;

        const numberInputs = [size1Input, xInput, yInput];

        if (type === "rectangle" || type === "triangle") {
            numberInputs.push(size2Input);
        }

        for (const input of numberInputs) {
            if (input.value.trim() === "") {
                throw new Error(
                    `Please complete all required fields for Shape ${index + 1}.`
                );
            }

            if (!Number.isFinite(Number(input.value))) {
                throw new Error(
                    `Enter valid numbers for Shape ${index + 1}.`
                );
            }
        }

        const size1 = Number(size1Input.value);
        const size2 = Number(size2Input.value);
        const x = Number(xInput.value);
        const y = Number(yInput.value);

        if (size1 <= 0 ||
            ((type === "rectangle" || type === "triangle") && size2 <= 0)) {
            throw new Error(
                `Dimensions of Shape ${index + 1} must be greater than zero.`
            );
        }

        const sign = role === "negative" ? -1 : 1;

        let area = 0;
        let cx = 0;
        let cy = 0;
        let width = 0;
        let height = 0;

        if (type === "rectangle") {
            width = size1;
            height = size2;

            area = width * height;
            cx = x + width / 2;
            cy = y + height / 2;
        }

        else if (type === "triangle") {
            width = size1;
            height = size2;

            area = 0.5 * width * height;
            cx = x + width / 3;
            cy = y + height / 3;
        }

        else if (type === "circle") {
            const radius = size1;

            width = 2 * radius;
            height = 2 * radius;

            area = Math.PI * radius * radius;
            cx = x;
            cy = y;
        }

        else if (type === "semicircle") {
            const radius = size1;

            width = 2 * radius;
            height = radius;

            area = 0.5 * Math.PI * radius * radius;
            cx = x;
            cy = y + (4 * radius) / (3 * Math.PI);
        }

        shapes.push({
            type,
            size1,
            size2,
            x,
            y,
            role,
            sign,
            area,
            signedArea: sign * area,
            cx,
            cy,
            width,
            height
        });
    });

    return shapes;
}

function format(value) {
    if (Math.abs(value) < 0.0000001) {
        return "0.00";
    }

    return Number(value.toFixed(3)).toString();
}

function shapeName(type) {
    const names = {
        rectangle: "Rectangle",
        triangle: "Right Triangle",
        circle: "Circle",
        semicircle: "Semicircle"
    };

    return names[type];
}

// Calculate the composite centroid.
function calculateCentroid() {
    try {
        const shapes = getShapes();

        let totalArea = 0;
        let sumAX = 0;
        let sumAY = 0;

        shapes.forEach(shape => {
            totalArea += shape.signedArea;
            sumAX += shape.signedArea * shape.cx;
            sumAY += shape.signedArea * shape.cy;
        });

        if (totalArea <= 0.0000001) {
            throw new Error(
                "Net area must be positive. Check your positive areas and holes."
            );
        }

        const centroidX = sumAX / totalArea;
        const centroidY = sumAY / totalArea;

        let solution = `
            <div class="result-box">
                <h3>Centroid Formulas</h3>
                <p>x̄ = Σ(Aᵢ × xᵢ) / ΣAᵢ</p>
                <p>ȳ = Σ(Aᵢ × yᵢ) / ΣAᵢ</p>
                <p>For holes, area is taken as negative.</p>
            </div>
        `;

        shapes.forEach((shape, index) => {
            const label = shapeName(shape.type);
            const signText = shape.sign < 0 ? "Negative" : "Positive";

            solution += `
                <div class="solution-step">
                    <h3>Shape ${index + 1}: ${label}</h3>
                    <p>Area type: ${signText}</p>
            `;

            if (shape.type === "rectangle") {
                solution += `
                    <p>Area = Width × Height</p>
                    <p>Area = ${format(shape.size1)} × ${format(shape.size2)}</p>
                    <p>A = ${format(shape.area)}</p>
                    <p>xᵢ = x + Width / 2 = ${format(shape.cx)}</p>
                    <p>yᵢ = y + Height / 2 = ${format(shape.cy)}</p>
                `;
            }

            else if (shape.type === "triangle") {
                solution += `
                    <p>Area = ½ × Base × Height</p>
                    <p>Area = ½ × ${format(shape.size1)} × ${format(shape.size2)}</p>
                    <p>A = ${format(shape.area)}</p>
                    <p>xᵢ = x + Base / 3 = ${format(shape.cx)}</p>
                    <p>yᵢ = y + Height / 3 = ${format(shape.cy)}</p>
                `;
            }

            else if (shape.type === "circle") {
                solution += `
                    <p>Area = πr²</p>
                    <p>Area = π × ${format(shape.size1)}²</p>
                    <p>A = ${format(shape.area)}</p>
                    <p>xᵢ = ${format(shape.cx)}</p>
                    <p>yᵢ = ${format(shape.cy)}</p>
                `;
            }

            else if (shape.type === "semicircle") {
                solution += `
                    <p>Area = ½πr²</p>
                    <p>Area = ½ × π × ${format(shape.size1)}²</p>
                    <p>A = ${format(shape.area)}</p>
                    <p>xᵢ = ${format(shape.cx)}</p>
                    <p>yᵢ = y + 4r / 3π = ${format(shape.cy)}</p>
                `;
            }

            solution += `
                    <p>Signed Area = ${format(shape.signedArea)}</p>
                    <p>Aᵢxᵢ = ${format(shape.signedArea * shape.cx)}</p>
                    <p>Aᵢyᵢ = ${format(shape.signedArea * shape.cy)}</p>
                </div>
            `;
        });

        solution += `
            <div class="result-box">
                <h3>Step: Calculate the totals</h3>
                <p>ΣA = ${format(totalArea)}</p>
                <p>Σ(Aᵢ × xᵢ) = ${format(sumAX)}</p>
                <p>Σ(Aᵢ × yᵢ) = ${format(sumAY)}</p>
            </div>

            <div class="result-box">
                <h3>Final Centroid Coordinates</h3>
                <p>x̄ = Σ(Aᵢ × xᵢ) / ΣA</p>
                <p>x̄ = ${format(sumAX)} / ${format(totalArea)}</p>
                <p class="answer">x̄ = ${format(centroidX)}</p>

                <br>

                <p>ȳ = Σ(Aᵢ × yᵢ) / ΣA</p>
                <p>ȳ = ${format(sumAY)} / ${format(totalArea)}</p>
                <p class="answer">ȳ = ${format(centroidY)}</p>
            </div>

            <div class="result-box">
                <h3>Final Answer</h3>
                <p class="answer">Centroid = (${format(centroidX)}, ${format(centroidY)})</p>
                <p>Total net area = ${format(totalArea)}</p>
            </div>

            <div class="result-box">
                <h3>Centre of Gravity</h3>
                <p>
                    For a thin composite plate of uniform material and
                    uniform thickness, the centre of gravity coincides
                    with the centroid.
                </p>
                <p class="answer">
                    C.G. = (${format(centroidX)}, ${format(centroidY)})
                </p>
            </div>
        `;

        result.innerHTML = solution;

        drawDiagram(shapes, centroidX, centroidY);

    } catch (error) {
        result.innerHTML = `<p class="error">${error.message}</p>`;
    }
}

// Draw all shapes and the final centroid.
function drawDiagram(shapes, centroidX, centroidY) {
    const minX = Math.min(0, ...shapes.map(s => s.x));
    const minY = Math.min(0, ...shapes.map(s => s.y));

    const maxX = Math.max(
        ...shapes.map(s => s.x + s.width),
        centroidX
    );

    const maxY = Math.max(
        ...shapes.map(s => s.y + s.height),
        centroidY
    );

    const rangeX = Math.max(maxX - minX, 1);
    const rangeY = Math.max(maxY - minY, 1);

    const scale = Math.min(500 / rangeX, 320 / rangeY);

    const originX = 75;
    const originY = 380;

    function px(x) {
        return originX + (x - minX) * scale;
    }

    function py(y) {
        return originY - (y - minY) * scale;
    }

    let drawing = `
        <defs>
            <marker id="centroidArrow" markerWidth="8" markerHeight="8"
                    refX="4" refY="4" orient="auto">
                <circle cx="4" cy="4" r="3" fill="#087f5b"/>
            </marker>
        </defs>

        <line x1="45" y1="${originY}" x2="610" y2="${originY}"
              class="axis-line"/>
        <line x1="${originX}" y1="25" x2="${originX}" y2="405"
              class="axis-line"/>

        <text x="615" y="${originY + 5}" class="shape-label">X</text>
        <text x="${originX + 8}" y="25" class="shape-label">Y</text>
        <text x="${originX - 15}" y="${originY + 18}" class="shape-label">O</text>
    `;

    shapes.forEach((shape, index) => {
        const x = px(shape.x);
        const y = py(shape.y);
        const width = shape.width * scale;
        const height = shape.height * scale;

        const cssClass = shape.sign < 0
            ? "shape-negative"
            : "shape-positive";

        if (shape.type === "rectangle") {
            drawing += `
                <rect x="${x}" y="${y - height}"
                      width="${width}" height="${height}"
                      class="${cssClass}"/>
            `;
        }

        else if (shape.type === "triangle") {
            drawing += `
                <polygon
                    points="${x},${y} ${x + width},${y} ${x},${y - height}"
                    class="${cssClass}"/>
            `;
        }

        else if (shape.type === "circle") {
            drawing += `
                <circle cx="${x}" cy="${y}"
                        r="${shape.size1 * scale}"
                        class="${cssClass}"/>
            `;
        }

        else if (shape.type === "semicircle") {
            const radius = shape.size1 * scale;

            drawing += `
                <path
                    d="M ${x - radius} ${y}
                       A ${radius} ${radius} 0 0 1 ${x + radius} ${y}
                       Z"
                    class="${cssClass}"/>
            `;
        }

        drawing += `
            <text x="${x + 5}" y="${y - height - 8}"
                  class="shape-label">S${index + 1}</text>
        `;
    });

    const cx = px(centroidX);
    const cy = py(centroidY);

    drawing += `
        <line x1="${cx - 12}" y1="${cy}"
              x2="${cx + 12}" y2="${cy}"
              class="centroid-cross"/>

        <line x1="${cx}" y1="${cy - 12}"
              x2="${cx}" y2="${cy + 12}"
              class="centroid-cross"/>

        <circle cx="${cx}" cy="${cy}" r="6"
                class="centroid-marker"/>

        <text x="${cx + 12}" y="${cy - 12}"
              class="shape-label">C.G. / Centroid</text>
    `;

    diagram.innerHTML = drawing;
}

addShapeBtn.addEventListener("click", () => {
    addShape();
});

calculateBtn.addEventListener("click", calculateCentroid);

resetBtn.addEventListener("click", () => {
    shapeContainer.innerHTML = "";
    shapeCount = 0;

    addShape("rectangle", 100, 60, 0, 0, "positive");
    addShape("circle", 15, "", 50, 30, "negative");

    result.innerHTML =
        "<p>Enter the shapes and click Calculate Centroid.</p>";

    diagram.innerHTML = `
        <text x="325" y="215" text-anchor="middle">
            Your diagram will appear here.
        </text>
    `;
});

// Default example: rectangle with a circular hole.
addShape("rectangle", 100, 60, 0, 0, "positive");
addShape("circle", 15, "", 50, 30, "negative");
