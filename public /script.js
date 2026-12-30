displayBrief(item.brief);

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });

        card.append(heading, date, button);
        historyList.appendChild(card);
    });
}

// =====================================
// NAVIGATION
// =====================================

function navigateTo(page) {
    const workspacePage = document.getElementById("workspacePage");
    const historyPage = document.getElementById("historyPage");
    const pageTitle = document.getElementById("pageTitle");

    if (page === "history") {
        workspacePage.classList.add("hidden");
        historyPage.classList.remove("hidden");
        pageTitle.textContent = "History";
        renderHistory();
    } else {
        historyPage.classList.add("hidden");
        workspacePage.classList.remove("hidden");
        pageTitle.textContent = "Workspace";
    }

    document.querySelectorAll(".nav-link").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === page
        );
    });

    sidebar.classList.remove("open");
}

document.querySelectorAll(".nav-link").forEach(button => {
    button.addEventListener("click", function() {
        navigateTo(button.dataset.page);
    });
});

// =====================================
// MOBILE SIDEBAR
// =====================================

menuBtn.addEventListener("click", function() {
    sidebar.classList.toggle("open");
});

// Close mobile sidebar when clicking outside
document.addEventListener("click", function(event) {
    const isMobile = window.innerWidth <= 700;

    if (
        isMobile &&
        sidebar.classList.contains("open") &&
        !sidebar.contains(event.target) &&
        !menuBtn.contains(event.target)
    ) {
        sidebar.classList.remove("open");
    }
});

// =====================================
// INITIALIZE
// =====================================

renderHistory();
