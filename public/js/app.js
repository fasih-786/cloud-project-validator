/================ FIREBASE INIT ================/

const firebaseConfig = { 
    apiKey: "AIzaSyBFvt4jq6RgUb9SCFoD1QH9nlOyEZHhN-o", 
    authDomain: "project-validator.firebaseapp.com", 
    projectId: "project-validator", 
    storageBucket: "project-validator.firebasestorage.app", 
    messagingSenderId: "15745382376", 
    appId: "1:15745382376:web:234213a77c0e2e05ad565d" 
};

firebase.initializeApp(firebaseConfig);

const db = firebase.firestore();
const auth = firebase.auth();

/================ GLOBAL DATA ================/

let submissions = [];

/================ AUTH SYSTEM ================/

async function signup() {

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const msg = document.getElementById("loginMsg");

    try {
        await auth.createUserWithEmailAndPassword(email, password);
        msg.innerText = "✅ Account created!";
    }
    catch (e) {
        msg.innerText = "❌ " + e.message;
    }
}

async function login() {

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        await auth.signInWithEmailAndPassword(email, password);

        window.location.href = "dashboard.html";
    }
    catch (e) {
        alert("Login Failed: " + e.message);
    }
}

function logout() {

    auth.signOut();
    window.location.href = "index.html";
}

/================ AUTH PROTECTION ================/

auth.onAuthStateChanged(user => {

    const page = window.location.pathname.split("/").pop();

    if (!user && page !== "index.html") {
        window.location.href = "index.html";
    }

    if (user && page === "index.html") {
        window.location.href = "dashboard.html";
    }

    if (user && document.getElementById("dashboard")) {
        loadFromFirebase();
    }
});

/================ NAVIGATION ================/

function openUploadPage() {
    window.location.href = "upload.html";
}

function goHome() {
    window.location.href = "dashboard.html";
}

/================ UPLOAD & VALIDATION ================/

async function upload() {

    const file = document.getElementById("file").files[0];
    const result = document.getElementById("result");

    if (!file) {
        alert("Select ZIP file");
        return;
    }

    const studentId = file.name.replace(".zip", "");

    const zip = await JSZip.loadAsync(file);
    const files = Object.keys(zip.files);

    const normalized = files.map(f => f.toLowerCase());

    const hasFile = (name) =>
        normalized.some(f => f.endsWith(name));

    // Detect project type
    const isReact =
        hasFile("package.json") &&
        normalized.some(f => f.includes("src/app.js"));

    const isNode =
        hasFile("package.json") &&
        normalized.some(f => f.includes("server.js"));

    let missing = [];

    if (isReact) {

        if (!hasFile("package.json")) missing.push("package.json");
        if (!normalized.some(f => f.includes("src"))) missing.push("src folder");

    }
    else if (isNode) {

        if (!hasFile("server.js")) missing.push("server.js");

    }
    else {

        const required = ["index.html", "style.css", "script.js"];

        missing = required.filter(f => !hasFile(f));
    }

    let score = missing.length === 0 ? 90 : 60;
    let grade = score >= 80 ? "A" : score >= 60 ? "B" : "C";

    const submission = {
        studentId,
        type: isReact ? "React" : isNode ? "Node" : "Web",
        score,
        grade,
        missing,
        timestamp: new Date().toISOString()
    };

    submissions.push(submission);

    await db.collection("submissions").add(submission);

    result.innerText = `
👨‍🎓 Student ID: ${studentId}
📦 Type: ${submission.type}
⭐ Score: ${score}
🏆 Grade: ${grade}
❌ Missing: ${missing.length ? missing.join(", ") : "None"}
`;

    render();
}

/================ FIREBASE LOAD ================/

async function loadFromFirebase() {

    const snap = await db.collection("submissions").orderBy("timestamp", "desc").get();

    submissions = snap.docs.map(doc => doc.data());

    render();
}

/================ DASHBOARD RENDER ================/

function render() {

    if (!document.getElementById("dashboard")) return;

    const search = document.getElementById("search")?.value?.toLowerCase() || "";
    const filter = document.getElementById("filter")?.value || "ALL";

    let data = submissions;

    if (filter !== "ALL") {
        data = data.filter(s => s.grade === filter);
    }

    if (search) {
        data = data.filter(s =>
            s.studentId.toLowerCase().includes(search)
        );
    }

    document.getElementById("dashboard").innerHTML = data.map(s => `
        <div class="card">
            <b>Student ID:</b> ${s.studentId}<br>
            <b>Type:</b> ${s.type}<br>
            <b>Score:</b> ${s.score}<br>
            <b>Grade:</b> ${s.grade}<br>
            <b>Missing:</b> ${s.missing.join(", ") || "None"}
        </div>
    `).join("");
}