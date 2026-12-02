
const sectionType = document.getElementById("sectionType");
const dimensionFields = document.getElementById("dimensionFields");
const sectionDescription = document.getElementById("sectionDescription");
const calculateBtn = document.getElementById("calculateBtn");
const resetBtn = document.getElementById("resetBtn");
const result = document.getElementById("result");
const diagram = document.getElementById("sectionDiagram");

// Dimension fields for each section.
const sectionSettings = {
    tee: {
        description: "T-Section: A horizontal flange is connected to a vertical web. The web is centred below the flange.",
        fields: [
            ["B", "Flange Width (B)"],
            ["tf", "Flange Thickness (tf)"],
            ["tw", "Web Thickness (tw)"],
            ["hw", "Web Height (hw)"]
        ]
    },

    angle: {
        description: "L-Section: Two perpendicular rectangular legs form an angle section. The vertical leg is on the left and the horizontal leg is at the bottom.",
        fields: [
            ["B", "Horizontal Width (B)"],
            ["H", "Vertical Height (H)"],
            ["t", "Thickness (t)"]
        ]
    },

    ibeam: {
        description: "I-Section: Two equal flanges are connected by a centred vertical web. Enter the clear web height between the flanges.",
        fields: [
            ["B", "Flange Width (B)"],
            ["tf", "Flange Thickness (tf)"],
            ["tw", "Web Thickness (tw)"],
            ["hw", "Clear Web Height (hw)"]
        ]
    },

    hollow: {
        description: "Hollow Rectangular Section: A smaller rectangular area is removed from the centre of a larger rectangle. The wall thickness is uniform.",
        fields: [
            ["B", "Outer Width (B)"],
            ["H", "Outer Height (H)"],
            ["t", "Wall Thickness (t)"]
        ]
    },

    triangle: {
        description: "Triangular Section: A right-angled triangle with its horizontal base and vertical height. The right angle is at the bottom-left corner.",
        fields: [
            ["B", "Base (B)"],
            ["H", "Height (H)"]
        ]
    }
};

// Show the correct dimension inputs.
function showFields() {
    const selected = sectionType.value;
    const settings = sectionSettings[selected];

    sectionDescription.textContent = settings.description;
    dimensionFields.innerHTML = "";

    settings.fields.forEach(field => {
        const wrapper = document.createElement("div");
        wrapper.className = "field";

        wrapper.innerHTML = `
            <label for="dimension-${field[0]}">${field[1]}</label>
            <input
                type="number"
                id="dimension-${field[0]}"
                min="0"
                step="any"
                placeholder="Enter ${field[1]}"
            >
        `;

        dimensionFields.appendChild(wrapper);
    });

    clearResult();
}

// Read and validate dimensions.
function getDimensions() {
    const settings = sectionSettings[sectionType.value];
    const dimensions = {};

    settings.fields.forEach(field => {
        const input = document.getElementById(`dimension-${field[0]}`);

        if (!input || input.value.trim() === "") {
            throw new Error(`Please enter ${field[1]}.`);
        }

        const value = Number(input.value);

        if (!Number.isFinite(value) || value <= 0) {
            throw new Error(`${field[1]} must be greater than zero.`);
        }

        dimensions[field[0]] = value;
    });

    return dimensions;
}

// Check whether the entered dimensions form a valid section.
function validateDimensions(d) {
    const type = sectionType.value;

    if (type === "tee") {
        if (d.tw >= d.B) {
            throw new Error("Web thickness must be smaller than flange width.");
        }
    }

    if (type === "angle") {
        if (d.t >= d.B || d.t >= d.H) {
            throw new Error("Thickness must be smaller than both section dimensions.");
        }
    }

    if (type === "ibeam") {
        if (d.tw >= d.B) {
            throw new Error("Web thickness must be smaller than flange width.");
        }
    }

    if (type === "hollow") {
        if (2 * d.t >= d.B || 2 * d.t >= d.H) {
            throw new Error("Wall thickness is too large for this hollow section.");
        }
    }
}

// Rectangle component.
function makeRectangle(name, x, y, b, h, sign = 1) {
    return {
        name,
        type: "rectangle",
        x, y, b, h,
        sign,
        area: b * h,
        cx: x + b / 2,
        cy: y + h / 2,
        localIxx: b * Math.pow(h, 3) / 12,
        localIyy: h * Math.pow(b, 3) / 12
    };
}

// Right triangle component.
// Right angle is at its bottom-left corner.
function makeTriangle(name, x, y, b, h) {
    return {
        name,
        type: "triangle",
        x, y, b, h,
        sign: 1,
        area: b * h / 2,
        cx: x + b / 3,
        cy: y + h / 3,
        localIxx: b * Math.pow(h, 3) / 36,
        localIyy: h * Math.pow(b, 3) / 36
    };
}

// Divide the selected section into simple components.
function createComponents(d) {
    const type = sectionType.value;
    const shapes = [];

    if (type === "tee") {
        // Web below the flange.
        shapes.push(
            makeRectangle(
                "Web",
                (d.B - d.tw) / 2,
                0,
                d.tw,
                d.hw
            )
        );

        // Horizontal flange.
        shapes.push(
            makeRectangle(
                "Flange",
                0,
                d.hw,
                d.B,
                d.tf
            )
        );
    }

    else if (type === "angle") {
        // Vertical leg.
        shapes.push(
            makeRectangle(
                "Vertical leg",
                0,
                0,
                d.t,
                d.H
            )
        );

        // Horizontal leg, without overlapping the vertical leg.
        shapes.push(
            makeRectangle(
                "Horizontal leg",
                d.t,
                0,
                d.B - d.t,
                d.t
            )
        );
    }

    else if (type === "ibeam") {
        // Bottom flange.
        shapes.push(
            makeRectangle(
                "Bottom flange",
                0,
                0,
                d.B,
                d.tf
            )
        );

        // Middle web.
        shapes.push(
            makeRectangle(
                "Web",
                (d.B - d.tw) / 2,
                d.tf,
                d.tw,
                d.hw
            )
        );

        // Top flange.
        shapes.push(
            makeRectangle(
                "Top flange",
                0,
                d.tf + d.hw,
                d.B,
                d.tf
            )
        );
    }

    else if (type === "hollow") {
        // Outer positive area.
        shapes.push(
            makeRectangle(
                "Outer rectangle",
                0,
                0,
                d.B,
                d.H
            )
        );

        // Inner negative area (hole).
        shapes.push(
            makeRectangle(
                "Inner hole",
                d.t,
                d.t,
                d.B - 2 * d.t,
                d.H - 2 * d.t,
                -1
            )
        );
    }

    else if (type === "triangle") {
        shapes.push(
            makeTriangle(
                "Right triangle",
                0,
                0,
                d.B,
                d.H
            )
        );
    }

    return shapes;
}

function format(value) {
    if (Math.abs(value) < 0.0000001) {
        return "0";
    }

    return Number(value.toFixed(3)).toString();
}

// Calculate centroid and centroidal moments of inertia.
function calculate() {
    try {
        const dimensions = getDimensions();
        validateDimensions(dimensions);

        const shapes = createComponents(dimensions);

        let totalArea = 0;
        let sumAX = 0;
        let sumAY = 0;

        // Step 1: Calculate total area and first moments.
        shapes.forEach(shape => {
            const signedArea = shape.sign * shape.area;

            totalArea += signedArea;
            sumAX += signedArea * shape.cx;
            sumAY += signedArea * shape.cy;
        });

        if (totalArea <= 0.0000001) {
            throw new Error("The net area must be positive.");
        }

        // Step 2: Locate the composite centroid.
        const xBar = sumAX / totalArea;
        const yBar = sumAY / totalArea;

        let totalIxx = 0;
        let totalIyy = 0;

        let solution = `
            <div class="result-box">
                <h3>Step 1: Divide the Section</h3>
                <p>The selected section is divided into simple shapes.</p>
                <p>Positive areas are added. Holes, if present, are subtracted.</p>
            </div>
        `;

        shapes.forEach((shape, index) => {
            const signedArea = shape.sign * shape.area;

            solution += `
                <div class="solution-step">
                    <h3>Component ${index + 1}: ${shape.name}</h3>
                    <p>Area = ${format(shape.area)}</p>
                    <p>Centroid x = ${format(shape.cx)}</p>
                    <p>Centroid y = ${format(shape.cy)}</p>
                    <p>Signed area = ${format(signedArea)}</p>
                </div>
            `;
        });

        solution += `
            <div class="result-box">
                <h3>Step 2: Calculate the Composite Centroid</h3>
                <p>ΣA = ${format(totalArea)}</p>
                <p>Σ(A × x) = ${format(sumAX)}</p>
                <p>Σ(A × y) = ${format(sumAY)}</p>
                <p>x̄ = Σ(A × x) / ΣA = ${format(xBar)}</p>
                <p>ȳ = Σ(A × y) / ΣA = ${format(yBar)}</p>
            </div>

            <div class="result-box">
                <h3>Step 3: Apply the Parallel Axis Theorem</h3>
                <p>Ixx = Ixx,c + A × dy²</p>
                <p>Iyy = Iyy,c + A × dx²</p>
                <p>dx = xi - x̄</p>
                <p>dy = yi - ȳ</p>
                <p>For holes, the entire contribution is negative.</p>
            </div>
        `;

        // Step 3: Calculate the inertia of each component.
        shapes.forEach((shape, index) => {
            const dx = shape.cx - xBar;
            const dy = shape.cy - yBar;

            const signedLocalIxx = shape.sign * shape.localIxx;
            const signedLocalIyy = shape.sign * shape.localIyy;

            const transferIxx = shape.sign * shape.area * dy * dy;
            const transferIyy = shape.sign * shape.area * dx * dx;

            const contributionIxx = signedLocalIxx + transferIxx;
            const contributionIyy = signedLocalIyy + transferIyy;

            totalIxx += contributionIxx;
            totalIyy += contributionIyy;

            solution += `
                <div class="solution-step">
                    <h3>Step 4.${index + 1}: ${shape.name}</h3>

                    <p>Component centroid: (${format(shape.cx)}, ${format(shape.cy)})</p>
                    <p>dx = ${format(shape.cx)} - ${format(xBar)} = ${format(dx)}</p>
                    <p>dy = ${format(shape.cy)} - ${format(yBar)} = ${format(dy)}</p>

                    <p>Local Ixx,c = ${format(shape.localIxx)}</p>
                    <p>Local Iyy,c = ${format(shape.localIyy)}</p>

                    <p><strong>About centroidal X-X axis:</strong></p>
                    <p>Ixx = Ixx,c + A × dy²</p>
                    <p>Ixx = ${format(signedLocalIxx)} + (${format(shape.sign * shape.area)} × ${format(dy)}²)</p>
                    <p>Ixx contribution = ${format(contributionIxx)}</p>

                    <p><strong>About centroidal Y-Y axis:</strong></p>
                    <p>Iyy = Iyy,c + A × dx²</p>
                    <p>Iyy = ${format(signedLocalIyy)} + (${format(shape.sign * shape.area)} × ${format(dx)}²)</p>
                    <p>Iyy contribution = ${format(contributionIyy)}</p>
                </div>
            `;
        });

        solution += `
            <div class="result-box">
                <h3>Step 5: Add All Component Contributions</h3>
                <p>Ixx = Σ individual Ixx contributions</p>
                <p>Iyy = Σ individual Iyy contributions</p>
                <p>Ixx = ${format(totalIxx)}</p>
                <p>Iyy = ${format(totalIyy)}</p>
            </div>

            <div class="result-box">
                <h3>Final Answer</h3>
                <p class="answer">Ixx = ${format(totalIxx)} units⁴</p>
                <p class="answer">Iyy = ${format(totalIyy)} units⁴</p>
                <p>Composite centroid = (${format(xBar)}, ${format(yBar)})</p>
                <p>Total area = ${format(totalArea)} units²</p>
            </div>
        `;

        result.innerHTML = solution;

        drawDiagram(shapes, xBar, yBar);

    } catch (error) {
        result.innerHTML = `<p class="error">${error.message}</p>`;
    }
}

// Draw the selected section and centroidal axes.
function drawDiagram(shapes, xBar, yBar) {
    const minX = Math.min(0, ...shapes.map(s => s.x));
    const minY = Math.min(0, ...shapes.map(s => s.y));

    const maxX = Math.max(...shapes.map(s => s.x + s.b));
    const maxY = Math.max(...shapes.map(s => s.y + s.h));

    const rangeX = Math.max(maxX - minX, 1);
    const rangeY = Math.max(maxY - minY, 1);

    const scale = Math.min(480 / rangeX, 300 / rangeY);

    const originX = 85;
    const originY = 375;

    const px = x => originX + (x - minX) * scale;
    const py = y => originY - (y - minY) * scale;

    let drawing = `
        <line x1="45" y1="${originY}" x2="610" y2="${originY}"
              class="axis-line"/>
        <line x1="${originX}" y1="25" x2="${originX}" y2="405"
              class="axis-line"/>
        <text x="615" y="${originY + 5}" class="diagram-text">X</text>
        <text x="${originX + 8}" y="25" class="diagram-text">Y</text>
        <text x="${originX - 15}" y="${originY + 18}" class="diagram-text">O</text>
    `;

    shapes.forEach(shape => {
        const x = px(shape.x);
        const y = py(shape.y);
        const b = shape.b * scale;
        const h = shape.h * scale;

        if (shape.type === "rectangle") {
            drawing += `
                <rect
                    x="${x}"
                    y="${y - h}"
                    width="${b}"
                    height="${h}"
                    class="${shape.sign < 0 ? "hole-shape" : "section-shape"}"
                />
            `;
        }

        if (shape.type === "triangle") {
            drawing += `
                <polygon
                    points="${x},${y} ${x + b},${y} ${x},${y - h}"
                    class="section-shape"
                />
            `;
        }
    });

    const cx = px(xBar);
    const cy = py(yBar);

    // Centroidal X-X axis.
    drawing += `
        <line
            x1="${px(minX) - 20}" y1="${cy}"
            x2="${px(maxX) + 20}" y2="${cy}"
            class="axis-line"
        />

        <line
            x1="${cx}" y1="${py(maxY) + 20}"
            x2="${cx}" y2="${py(minY) - 20}"
            class="axis-line"
        />

        <circle cx="${cx}" cy="${cy}" r="6" class="centroid-dot"/>

        <text x="${cx + 10}" y="${cy - 12}" class="diagram-text">G</text>
        <text x="${px(maxX) + 22}" y="${cy - 8}" class="diagram-text">X-X</text>
        <text x="${cx + 8}" y="${py(maxY) + 12}" class="diagram-text">Y-Y</text>
    `;

    diagram.innerHTML = drawing;
}

function clearResult() {
    result.innerHTML =
        "<p>Enter the dimensions and click Calculate Moment of Inertia.</p>";

    diagram.innerHTML = `
        <text x="325" y="215" text-anchor="middle">
            Your section diagram will appear here.
        </text>
    `;
}

sectionType.addEventListener("change", () => {
    showFields();
});

calculateBtn.addEventListener("click", calculate);

resetBtn.addEventListener("click", () => {
    showFields();
});

// Initial display.
showFields();
