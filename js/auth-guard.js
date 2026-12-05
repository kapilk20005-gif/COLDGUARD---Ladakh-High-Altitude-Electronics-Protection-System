import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";
import { auth } from "./firebase.js";

onAuthStateChanged(auth, async user => {
  if (!user) {
    window.location.replace("auth.html");
    return;
  }

  document.documentElement.classList.remove("auth-pending");
  const label = document.getElementById("signedInUser");
  if (label) label.textContent = user.displayName || user.email || "Operator";

  try {
    await import("./dashboard.js");
  } catch (error) {
    console.error("ColdGuard dashboard could not be loaded:", error);
    window.dispatchEvent(new CustomEvent("coldguard-dashboard-error", {
      detail: "Dashboard modules could not be loaded. Check your connection and Firebase configuration."
    }));
  }
});

document.getElementById("logoutBtn")?.addEventListener("click", async () => {
  const button = document.getElementById("logoutBtn");
  button.disabled = true;
  button.textContent = "Signing out…";
  try {
    await signOut(auth);
    window.location.replace("auth.html");
  } catch (error) {
    console.error("ColdGuard sign-out failed:", error);
    button.disabled = false;
    button.textContent = "Log out";
    alert("Could not sign out. Please check your connection and try again.");
  }
});
