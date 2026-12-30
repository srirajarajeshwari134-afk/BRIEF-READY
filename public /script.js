
/* =========================================
   BRIEFREADY - MAIN APPLICATION
========================================= */

// Keep this endpoint matching your deployed backend.
const API_URL = "/api/analyze";

const $ = id => document.getElementById(id);

let currentUser = null;
let latestResult = null;
let latestRequest = "";
let latestTitle = "";
let briefs = [];

let authMode = "login";

/* =========================================
   STORAGE
========================================= */

function getUsers() {
    return JSON.parse(localStorage.getItem("br_users") || "{}");
}

function saveUsers(users) {
    localStorage.setItem("br_users", JSON.stringify(users));
}

function getStorageKey() {
    return currentUser ? `br_briefs_${currentUser.email}` : "br_briefs_guest";
}

function loadBriefs() {
    briefs = JSON.parse(localStorage.getItem(getStorageKey()) || "[]");
}

function saveBriefs() {
    localStorage.setItem(getStorageKey(), JSON.stringify(briefs));
    updateDashboard();
}

/* =========================================
   AUTHENTICATION - DEMO ONLY
========================================= */

function showAuth(mode) {
    authMode = mode;

    $("authTitle").textContent =
        mode === "login" ? "Welcome back." : "Create your account.";

    $("authSubtitle").textContent =
        mode === "login"
            ? "Sign in to manage your project briefs."
            : "Start organizing your ideas with BriefReady.";

    $("authSubmit").textContent =
        mode === "login" ? "Sign in" : "Create account";

    $("authSwitchText").textContent =
        mode === "login" ? "Don't have an account?" : "Already have an account?";

    $("authSwitch").textContent =
        mode === "login" ? "Create account" : "Sign in";

    $("authName").classList.toggle("hidden", mode === "login");
    $("nameLabel").classList.toggle("hidden", mode === "login");

    $("authName").required = mode === "signup";
    $("authMessage").textContent = "";
}

$("authSwitch").addEventListener("click", () => {
    showAuth(authMode === "login" ? "signup" : "login");
});

$("authForm").addEventListener("submit", e => {
    e.preventDefault();

    const name = $("authName").value.trim();
    const email = $("authEmail").value.trim().toLowerCase();
    const password = $("authPassword").value;

    const users = getUsers();

    if (authMode === "signup") {

        if (!name) {
            return showAuthMessage("Please enter your name.");
        }

        if (users[email]) {
            return showAuthMessage("An account with this email already exists.");
        }

        users[email] = {
            name,
            email,
            password
        };

        saveUsers(users);

        currentUser = { name, email };

        startApp();
        toast("Welcome to BriefReady!");

    } else {

        const user = users[email];

        if (!user || user.password !== password) {
            return showAuthMessage("Incorrect email or password.");
        }

        currentUser = {
            name: user.name,
            email: user.email
        };

        startApp();
        toast("Welcome back!");
    }

    $("authForm").reset();
});

function showAuthMessage(message) {
    $("authMessage").textContent = message;
}

/* =========================================
   START / LOGOUT
========================================= */

function startApp() {
    if (!currentUser) return;

    sessionStorage.setItem("br_session", currentUser.email);

    $("authPage").classList.add("hidden");
    $("appPage").classList.remove("hidden");

    updateUserUI();
    loadBriefs();
    updateDashboard();

    showPage("dashboardPage");
}

function logout() {
    sessionStorage.removeItem("br_session");

    currentUser = null;
    briefs = [];
    latestResult = null;

    $("appPage").classList.add("hidden");
    $("authPage").classList.remove("hidden");

    $("authForm").reset();
    showAuth("login");

    $("profileMenu").classList.add("hidden");

    toast("Signed out successfully.");
}

$("logoutBtn").addEventListener("click", logout);
$("settingsLogout").addEventListener("click", logout);

/* Restore session */

const savedSession = sessionStorage.getItem("br_session");
const savedUsers = getUsers();

if (savedSession && savedUsers[savedSession]) {
    currentUser = {
        name: savedUsers[savedSession].name,
        email: savedSession
    };

    startApp();
} else {
    showAuth("login");
}

/* =========================================
   USER PROFILE
========================================= */

function updateUserUI() {
    const name = currentUser.name;
    const email = currentUser.email;
    const initial = name.charAt(0).toUpperCase();

    $("sideName").textContent = name;
    $("topName").textContent = name;
    $("menuName").textContent = name;
    $("menuEmail").textContent = email;

    $("sideAvatar").textContent = initial;
    $("topAvatar").textContent = initial;

    $("settingName").value = name;
    $("settingEmail").value = email;
}

$("saveProfileBtn").addEventListener("click", () => {
    const newName = $("settingName").value.trim();

    if (!newName) {
        return toast("Please enter a valid name.");
    }

    const users = getUsers();

    if (!users[currentUser.email]) {
        return toast("Account not found.");
    }

    users[currentUser.email].name = newName;
    saveUsers(users);

    currentUser.name = newName;

    updateUserUI();

    toast("Profile updated successfully.");
});

/* =========================================
   PROFILE DROPDOWN
========================================= */

$("profileBtn").addEventListener("click", () => {
    $("profileMenu").classList.toggle("hidden");
});

document.addEventListener("click", e => {
    if (!e.target.closest(".profile-wrapper")) {
        $("profileMenu").classList.add("hidden");
    }
});

/* =========================================
   NAVIGATION
========================================= */

function showPage(pageId) {
    document.querySelectorAll(".page-content").forEach(page => {
        page.classList.add("hidden");
    });

    const page = $(pageId);

    if (!page) return;

    page.classList.remove("hidden");

    const titles = {
        dashboardPage: "Dashboard",
        createPage: "Create brief",
        historyPage: "My briefs",
        settingsPage: "Settings"
    };

    $("breadcrumbName").textContent = titles[pageId] || "Workspace";

    document.querySelectorAll(".nav-link[data-page]").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.page === pageId);
    });

    $("sidebar").classList.remove("open");
    $("profileMenu").classList.add("hidden");

    if (pageId === "historyPage") {
        renderHistory();
    }

    if (pageId === "dashboardPage") {
        updateDashboard();
    }
}

document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

/* =========================================
   MOBILE MENU
========================================= */

$("menuBtn").addEventListener("click", () => {
    $("sidebar").classList.toggle("open");
});

/* =========================================
   DARK / LIGHT MODE
========================================= */

function applyTheme(dark) {
    document.body.classList.toggle("dark", dark);

    $("darkToggle").checked = dark;
    $("themeBtn").textContent = dark ? "☀" : "☾";

    localStorage.setItem("br_theme", dark ? "dark" : "light");
}

const savedTheme = localStorage.getItem("br_theme");

applyTheme(savedTheme === "dark");

$("themeBtn").addEventListener("click", () => {
    applyTheme(!document.body.classList.contains("dark"));
});

$("darkToggle").addEventListener("change", e => {
    applyTheme(e.target.checked);
});

/* =========================================
   GENERATE PROJECT BRIEF
========================================= */

$("generateBtn").addEventListener("click", generateBrief);

async function generateBrief() {

    const title = $("projectTitle").value.trim();
    const category = $("projectCategory").value;
    const request = $("clientRequest").value.trim();

    if (!title || !request) {
        toast("Please enter project name and requirements.");
        return;
    }

    latestTitle = title;
    latestRequest = request;

    $("loadingState").classList.remove("hidden");
    $("briefOutput").classList.add("hidden");
    $("generateBtn").disabled = true;

    try {

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title,
                category,
                request
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to generate brief.");
        }

        latestResult = data.brief || data.result || data;

        displayBrief(latestResult, title);

        $("briefOutput").classList.remove("hidden");

        toast("Project brief generated!");

    } catch (error) {

        console.error("Brief generation error:", error);

        toast(error.message || "Something went wrong. Check your API connection.");

    } finally {

        $("loadingState").classList.add("hidden");
        $("generateBtn").disabled = false;
    }
}

/* =========================================
   DISPLAY BRIEF
========================================= */

function displayBrief(data, title) {

    const overview =
        data.overview ||
        data.projectOverview ||
        data.project_overview ||
        data.description ||
        "No overview provided.";

    const objectives =
        data.objectives || [];

    const audience =
        data.audience ||
        data.targetAudience ||
        data.target_audience ||
        "To be determined.";

    const requirements =
        data.requirements ||
        data.keyRequirements ||
        data.key_requirements ||
        [];

    const timeline =
        data.timeline ||
        data.suggestedTimeline ||
        data.suggested_timeline ||
        "To be determined.";

    const notes =
        data.notes ||
        data.additionalNotes ||
        data.additional_notes ||
        "No additional notes.";

    $("outputTitle").textContent = title;

    $("overviewOutput").textContent = overview;
    $("audienceOutput").textContent = audience;
    $("timelineOutput").textContent = timeline;
    $("notesOutput").textContent = notes;

    function fillList(element, items) {

        element.replaceChildren();

        if (typeof items === "string") {
            items = items.split(/\n/).filter(Boolean);
        }

        if (!Array.isArray(items)) {
            items = [];
        }

        items.forEach(item => {
            const li = document.createElement("li");
            li.textContent = typeof item === "string"
                ? item
                : JSON.stringify(item);

            element.appendChild(li);
        });

        if (!items.length) {
            const li = document.createElement("li");
            li.textContent = "Not specified.";
            element.appendChild(li);
        }
    }

    fillList($("objectivesOutput"), objectives);
    fillList($("requirementsOutput"), requirements);
}

/* =========================================
   COPY BRIEF
========================================= */

$("copyBtn").addEventListener("click", async () => {

    if (!latestResult) return;

    const text = `
PROJECT BRIEF: ${latestTitle}

PROJECT OVERVIEW
${$("overviewOutput").textContent}

OBJECTIVES
${$("objectivesOutput").innerText}

TARGET AUDIENCE
${$("audienceOutput").textContent}

KEY REQUIREMENTS
${$("requirementsOutput").innerText}

SUGGESTED TIMELINE
${$("timelineOutput").textContent}

ADDITIONAL NOTES
${$("notesOutput").textContent}
`;

    try {
        await navigator.clipboard.writeText(text);
        toast("Brief copied successfully!");
    } catch {
        toast("Clipboard access unavailable.");
    }
});

/* =========================================
   SAVE BRIEF
========================================= */

$("saveBtn").addEventListener("click", () => {

    if (!latestResult) {
        return toast("Generate a brief first.");
    }

    const brief = {
        id: Date.now(),
        title: latestTitle,
        request: latestRequest,
        category: $("projectCategory").value,
        result: latestResult,
        createdAt: new Date().toISOString()
    };

    briefs.unshift(brief);

    saveBriefs();

    toast("Brief saved successfully!");

    showPage("historyPage");
});

/* =========================================
   HISTORY
========================================= */

function renderHistory() {

    const container = $("historyList");
    const search = $("historySearch").value.toLowerCase();

    container.replaceChildren();

    const filtered = briefs.filter(brief =>
        brief.title.toLowerCase().includes(search)
    );

    if (!filtered.length) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.textContent = search
            ? "No matching briefs found."
            : "No saved briefs yet. Create your first project brief.";
        container.appendChild(empty);
        return;
    }

    filtered.forEach(brief => {

        const item = document.createElement("div");
        item.className = "brief-item";

        const info = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = brief.title;

        const details = document.createElement("p");
        details.textContent =
            `${brief.category} · ${new Date(brief.createdAt).toLocaleDateString()}`;

        info.append(title, details);

        const actions = document.createElement("div");
        actions.className = "brief-actions";

        const open = createActionButton("Open", () => {
            latestResult = brief.result;
            latestTitle = brief.title;
            latestRequest = brief.request;

            $("projectTitle").value = brief.title;
            $("projectCategory").value = brief.category;
            $("clientRequest").value = brief.request;

            displayBrief(brief.result, brief.title);

            $("briefOutput").classList.remove("hidden");

            showPage("createPage");
        });

        const rename = createActionButton("Rename", () => {
            const newName = prompt("Enter a new project name:", brief.title);

            if (newName && newName.trim()) {
                brief.title = newName.trim();

                saveBriefs();
                renderHistory();

                toast("Brief renamed.");
            }
        });

        const remove = createActionButton("Delete", () => {
            if (!confirm("Delete this saved brief?")) return;

            briefs = briefs.filter(b => b.id !== brief.id);

            saveBriefs();
            renderHistory();

            toast("Brief deleted.");
        });

        actions.append(open, rename, remove);
        item.append(info, actions);

        container.appendChild(item);
    });
}

function createActionButton(label, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", callback);
    return button;
}

$("historySearch").addEventListener("input", renderHistory);

/* =========================================
   DASHBOARD
========================================= */

function updateDashboard() {

    $("totalBriefs").textContent = briefs.length;

    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

    const recent = briefs.filter(brief =>
        new Date(brief.createdAt).getTime() >= weekAgo
    );

    $("recentActivity").textContent = recent.length;

    const container = $("recentList");
    container.replaceChildren();

    if (!briefs.length) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.textContent = "No projects yet. Start by creating your first brief.";
        container.appendChild(empty);
        return;
    }

    briefs.slice(0, 3).forEach(brief => {

        const item = document.createElement("div");
        item.className = "brief-item";

        const info = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = brief.title;

        const details = document.createElement("p");
        details.textContent =
            `${brief.category} · ${new Date(brief.createdAt).toLocaleDateString()}`;

        info.append(title, details);

        const button = createActionButton("View →", () => {
            const historyItem = briefs.find(b => b.id === brief.id);
            if (!historyItem) return;

            latestResult = historyItem.result;
            latestTitle = historyItem.title;
            latestRequest = historyItem.request;

            $("projectTitle").value = historyItem.title;
            $("projectCategory").value = historyItem.category;
            $("clientRequest").value = historyItem.request;

            displayBrief(historyItem.result, historyItem.title);
            $("briefOutput").classList.remove("hidden");

            showPage("createPage");
        });

        item.append(info, button);
        container.appendChild(item);
    });
}

/* =========================================
   TOAST NOTIFICATIONS
========================================= */

function toast(message) {

    const notification = document.createElement("div");

    notification.className = "toast";
    notification.textContent = message;

    $("toastContainer").appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}
