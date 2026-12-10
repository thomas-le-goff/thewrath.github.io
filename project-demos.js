const motionAllowed = matchMedia("(prefers-reduced-motion: no-preference)");

for (const image of document.querySelectorAll("img[data-animation]")) {
    const project = image.closest(".timeline-item");
    const poster = image.getAttribute("src");
    let hovered = false;

    function updatePreview() {
        const active = hovered || project.matches(":focus-within");
        const source = motionAllowed.matches && active ? image.dataset.animation : poster;
        if (image.getAttribute("src") !== source) {
            image.src = source;
        }
    }

    project.addEventListener("pointerenter", (event) => {
        hovered = event.pointerType === "mouse";
        updatePreview();
    });
    project.addEventListener("pointerleave", () => {
        hovered = false;
        updatePreview();
    });
    project.addEventListener("focusin", updatePreview);
    project.addEventListener("focusout", () => queueMicrotask(updatePreview));
    motionAllowed.addEventListener("change", updatePreview);
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && image.getAttribute("src") !== poster) {
            image.src = poster;
        }
    });
}

const root = document.documentElement;
const profileToggle = document.getElementById("profile-toggle");
const avatar = document.getElementById("avatar");
const summary = document.getElementById("profile-summary");
const personalSummary = summary.textContent.trim();
const personalTimeline = document.getElementById("personal-timeline");
const professionalTimeline = document.getElementById("professional-timeline");
const profileStatus = document.getElementById("profile-status");

function showProfile(profile) {
    const professional = profile === "professional";
    if (profile === root.dataset.profile) return;

    root.dataset.profile = profile;
    root.dataset.theme = professional ? "light" : "dark";
    avatar.src = professional ? "images/irl.jpeg" : "images/ivl.png";
    summary.textContent = professional
        ? "Backend API Engineer at Marine Weather Intelligence"
        : personalSummary;
    personalTimeline.hidden = professional;
    professionalTimeline.hidden = !professional;
    profileToggle.setAttribute("aria-checked", String(professional));
}

showProfile("personal");
profileToggle.hidden = false;

profileToggle.addEventListener("click", () => {
    profileStatus.textContent = "";
    showProfile(root.dataset.profile === "personal" ? "professional" : "personal");
});

for (const link of document.querySelectorAll("a[data-profile]")) {
    link.addEventListener("pointerenter", (event) => {
        if (event.pointerType !== "mouse" || link.dataset.profile === root.dataset.profile) return;
        showProfile(link.dataset.profile);
        profileStatus.textContent = root.dataset.profile === "professional"
            ? "Showing experience and education."
            : "Showing personal projects.";
    });
}

if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;

            revealObserver.unobserve(entry.target);
            if (motionAllowed.matches) {
                entry.target.classList.add("is-revealing");
                entry.target.addEventListener("animationend", () => {
                    entry.target.classList.remove("is-revealing");
                }, { once: true });
            }
        }
    });

    for (const image of document.querySelectorAll("#personal-timeline .timeline-item img")) {
        revealObserver.observe(image);
    }
}
