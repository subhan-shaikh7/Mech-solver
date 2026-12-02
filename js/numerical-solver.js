
const topics = {
    1: [
        {
            title: "Resolution of Forces",
            description: "Calculate horizontal and vertical components of forces."
        },
        {
            title: "Parallelogram Law",
            description: "Find the resultant of two forces using the parallelogram law."
        },
        {
            title: "Concurrent Force System",
            description: "Calculate resultant magnitude and direction of multiple forces."
        },
        {
            title: "Resultant of Parallel Forces",
            description: "Find the magnitude and position of parallel force resultants."
        },
        {
            title: "Moment of Force",
            description: "Calculate moment of a force about a point or axis."
        },
        {
            title: "Couple",
            description: "Calculate the moment produced by a couple."
        },
        {
            title: "General Force System",
            description: "Calculate resultant force and resultant moment."
        },
        {
            title: "Centroid",
            description: "Find the centroid of standard and composite areas."
        },
        {
            title: "Moment of Inertia",
            description: "Calculate area moment of inertia for standard and composite sections."
        }
    ],

    2: [
        {
            title: "Equilibrium of Forces",
            description: "Solve numerical problems using equilibrium conditions."
        },
        {
            title: "Free Body Diagram",
            description: "Identify forces and reactions acting on a body."
        },
        {
            title: "UDL and UVL",
            description: "Convert distributed loads into equivalent point loads."
        },
        {
            title: "Simply Supported Beam",
            description: "Calculate reactions at beam supports."
        },
        {
            title: "Overhanging Beam",
            description: "Calculate support reactions for overhanging beams."
        },
        {
            title: "Inclined Plane Problems",
            description: "Calculate normal reactions and forces on inclined surfaces."
        },
        {
            title: "Boom and Cable",
            description: "Calculate cable tension and support reactions."
        },
        {
            title: "Connected Cables",
            description: "Find tensions in connected cable systems."
        },
        {
            title: "Jib Crane",
            description: "Calculate forces in jib and tie members."
        },
        {
            title: "Roller and Hinge Supports",
            description: "Calculate reactions at different support types."
        }
    ]
};

function selectUnit(unit, button) {

    document.querySelectorAll(".unit-card").forEach(card => {
        card.classList.remove("active");
    });

    button.classList.add("active");

    document.getElementById("topicHeading").textContent =
        "Unit " + unit + " Numerical Topics";

    document.getElementById("selectedTitle").textContent =
        "Choose a Numerical Topic";

    document.getElementById("selectedDescription").textContent =
        "Select a topic card to see its details.";

    const grid = document.getElementById("topicGrid");
    grid.innerHTML = "";

    topics[unit].forEach((topic, index) => {

        const card = document.createElement("button");
        card.className = "topic-card";

        card.innerHTML = `
            <span class="topic-number">
                ${String(index + 1).padStart(2, "0")}
            </span>

            <div class="topic-info">
                <h3>${topic.title}</h3>
                <p>${topic.description}</p>
            </div>
        `;

        card.addEventListener("click", () => {
            selectTopic(topic, card);
        });

        grid.appendChild(card);
    });
}

function selectTopic(topic, card) {

    document.querySelectorAll(".topic-card").forEach(item => {
        item.classList.remove("active");
    });

    card.classList.add("active");

    document.getElementById("selectedTitle").textContent =
        topic.title;

    document.getElementById("selectedDescription").textContent =
        topic.description;

    const section = document.getElementById("selectedSection");

    if (topic.title === "Resolution of Forces") {

        section.innerHTML = `
            <h2>Resolution of Forces Calculator</h2>

            <div class="calculator-inputs">

                <label>Force (N)</label>
                <input type="number" id="resolutionForce"
                    placeholder="Enter force" min="0" step="any">

                <label>Angle (degrees)</label>
                <input type="number" id="resolutionAngle"
                    placeholder="Enter angle" step="any">

                <button class="solve-btn" onclick="solveResolution()">
                    Calculate
                </button>

            </div>

            <div id="resolutionDiagram"></div>
            <div id="resolutionResult"></div>
        `;

    } else {

        section.innerHTML = `
            <h2>${topic.title}</h2>
            <p>${topic.description}</p>
            <p>Calculator coming next.</p>
        `;
    }

    section.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}


// RESOLUTION OF FORCES CALCULATION

function solveResolution() {

    const force = parseFloat(
        document.getElementById("resolutionForce").value
    );

    const angle = parseFloat(
        document.getElementById("resolutionAngle").value
    );

    const result = document.getElementById("resolutionResult");
    const diagram = document.getElementById("resolutionDiagram");

    if (!Number.isFinite(force) || !Number.isFinite(angle) ||
        force < 0 || angle < 0 || angle > 360) {

        result.innerHTML = `
            <p class="error-message">
                Please enter a valid force and an angle between 0° and 360°.
            </p>
        `;

        diagram.innerHTML = "";
        return;
    }

    const radians = angle * Math.PI / 180;

    const Fx = force * Math.cos(radians);
    const Fy = force * Math.sin(radians);

    const format = value =>
        Math.abs(value) < 0.000001 ? "0.00" : value.toFixed(2);

    // Diagram

    const scale = force > 0 ? 100 / force : 0;
    const x = Fx * scale;
    const y = -Fy * scale;

    diagram.innerHTML = `
        <h3>Force Resolution Diagram</h3>

        <svg viewBox="0 0 320 240"
             width="100%" style="max-width:420px">

            <defs>
                <marker id="forceArrow"
                    markerWidth="8" markerHeight="8"
                    refX="5" refY="3" orient="auto">
                    <path d="M0,0 L0,6 L6,3 Z" fill="#0891b2"/>
                </marker>
            </defs>

            <line x1="35" y1="170" x2="285" y2="170"
                stroke="#64748b" stroke-width="1.5"/>

            <line x1="60" y1="210" x2="60" y2="25"
                stroke="#64748b" stroke-width="1.5"/>

            <line x1="60" y1="170"
                x2="${60 + x}" y2="170"
                stroke="#16a34a" stroke-width="2"
                stroke-dasharray="5,4"/>

            <line x1="${60 + x}" y1="170"
                x2="${60 + x}" y2="${170 + y}"
                stroke="#f59e0b" stroke-width="2"
                stroke-dasharray="5,4"/>

            <line x1="60" y1="170"
                x2="${60 + x}" y2="${170 + y}"
                stroke="#0891b2" stroke-width="3"
                marker-end="url(#forceArrow)"/>

            <circle cx="60" cy="170" r="3" fill="#1e293b"/>

            <text x="290" y="174" font-size="12">X</text>
            <text x="52" y="20" font-size="12">Y</text>

            <text x="${60 + x / 2}" y="190"
                font-size="11" fill="#16a34a">Fx</text>

            <text x="${65 + x}" y="${170 + y / 2}"
                font-size="11" fill="#b45309">Fy</text>

            <text x="${60 + x / 2}" y="${170 + y - 12}"
                font-size="11" fill="#0891b2">F = ${force} N</text>

        </svg>
    `;

    // Step-by-step solution

    result.innerHTML = `
        <div class="result">

            <h3>Step-by-Step Solution</h3>

            <h4>Given Data:</h4>

            <p>Force (F) = ${force} N</p>
            <p>Angle (θ) = ${angle}°</p>

            <h4>Step 1: Horizontal Component</h4>

            <p>Formula:</p>
            <p>Fx = F × cos θ</p>

            <p>Substitution:</p>
            <p>Fx = ${force} × cos(${angle}°)</p>

            <p>Fx = ${format(Fx)} N</p>

            <h4>Step 2: Vertical Component</h4>

            <p>Formula:</p>
            <p>Fy = F × sin θ</p>

            <p>Substitution:</p>
            <p>Fy = ${force} × sin(${angle}°)</p>

            <p>Fy = ${format(Fy)} N</p>

            <div class="final-answer">
                <h3>Final Answer</h3>
                <p>Horizontal Component = ${format(Fx)} N</p>
                <p>Vertical Component = ${format(Fy)} N</p>
            </div>

        </div>
    `;
}


// Show Unit 1 topics when the page opens

selectUnit(1, document.querySelector(".unit-card"));
