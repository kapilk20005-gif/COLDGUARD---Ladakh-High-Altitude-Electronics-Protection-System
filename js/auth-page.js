import {
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  updateProfile, sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";
import { auth } from "./firebase.js";

const $ = id => document.getElementById(id);
let mode = "login";
const form = $("authForm");
const message = $("authMessage");
const submit = $("submitBtn");

function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = `auth-message-box ${type}`;
}
function friendlyError(error) {
  const errors = {
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/user-not-found": "No account was found for this email.",
    "auth/wrong-password": "The password is incorrect.",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/email-already-in-use": "An account with this email already exists. Sign in instead.",
    "auth/weak-password": "Choose a stronger password with at least 6 characters.",
    "auth/too-many-requests": "Too many attempts. Please wait and try again.",
    "auth/network-request-failed": "Network error. Check your internet connection.",
    "auth/operation-not-allowed": "Email/password sign-in is not enabled in Firebase Authentication.",
    "auth/unauthorized-domain": "This website domain is not authorized in Firebase Authentication."
  };
  return errors[error.code] || "Unable to complete the request. Please try again.";
}
function setMode(next) {
  mode = next;
  const registering = mode === "register";
  $("loginTab").classList.toggle("active", !registering);
  $("registerTab").classList.toggle("active", registering);
  $("loginTab").setAttribute("aria-selected", String(!registering));
  $("registerTab").setAttribute("aria-selected", String(registering));
  $("nameField").hidden = !registering;
  $("confirmField").hidden = !registering;
  $("forgotBtn").hidden = registering;
  $("fullName").required = registering;
  $("confirmPassword").required = registering;
  $("formEyebrow").textContent = registering ? "JOIN THE NETWORK" : "WELCOME BACK";
  $("formTitle").textContent = registering ? "Create your account" : "Sign in to ColdGuard";
  $("formSubtitle").textContent = registering
    ? "Create an operator account to access the monitoring workspace."
    : "Enter your account details to open the monitoring dashboard.";
  $("password").autocomplete = registering ? "new-password" : "current-password";
  submit.innerHTML = registering ? 'Create account <span aria-hidden="true">→</span>' : 'Sign in <span aria-hidden="true">→</span>';
  showMessage("");
}
$("loginTab").addEventListener("click", () => setMode("login"));
$("registerTab").addEventListener("click", () => setMode("register"));

onAuthStateChanged(auth, user => {
  if (user) window.location.replace("index.html");
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  showMessage("");

  const email = $("email").value.trim().toLowerCase();
  const password = $("password").value;
  if (!email || !password) return showMessage("Enter your email address and password.");

  if (mode === "register") {
    const name = $("fullName").value.trim();
    if (!name) return showMessage("Please enter your full name.");
    if (name.length > 80) return showMessage("Name must be 80 characters or fewer.");
    if (password.length < 6) return showMessage("Password must contain at least 6 characters.");
    if (password !== $("confirmPassword").value) return showMessage("Passwords do not match.");
  }

  const registering = mode === "register";
  submit.disabled = true;
  submit.textContent = registering ? "Creating account…" : "Signing in…";

  try {
    if (registering) {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName: $("fullName").value.trim() });
      showMessage("Account created. Opening your dashboard…", "success");
    } else {
      await signInWithEmailAndPassword(auth, email, password);
      showMessage("Signed in successfully. Opening dashboard…", "success");
    }
    window.location.replace("index.html");
  } catch (error) {
    showMessage(friendlyError(error));
    submit.disabled = false;
    submit.innerHTML = registering ? 'Create account <span aria-hidden="true">→</span>' : 'Sign in <span aria-hidden="true">→</span>';
  }
});

$("forgotBtn").addEventListener("click", async () => {
  const email = $("email").value.trim().toLowerCase();
  if (!email) return showMessage("Enter your email address first.");
  const button = $("forgotBtn");
  button.disabled = true;
  try {
    await sendPasswordResetEmail(auth, email);
    showMessage("If an account exists for this address, a password reset email will be sent.", "success");
  } catch (error) {
    showMessage(friendlyError(error));
  } finally {
    button.disabled = false;
  }
});
