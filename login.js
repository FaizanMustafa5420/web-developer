import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBoyF5hN4kN1B-7umRZa4uV-BJLiqrOzbk",
  authDomain: "spotify-login-4b641.firebaseapp.com",
  projectId: "spotify-login-4b641",
  storageBucket: "spotify-login-4b641.firebasestorage.app",
  messagingSenderId: "293697611672",
  appId: "1:293697611672:web:4f65a0eef8764881deeded",
  measurementId: "G-FWB6XWRWHH"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

const SESSION_KEY = "spotify_clone_user";
const EMPTY_EMAIL_MSG = "Please enter your email address.";
const INVALID_EMAIL_MSG = "This email is invalid. Make sure it's written like example@email.com";

const loginForm = document.getElementById("loginForm");
const emailStep = document.getElementById("emailStep");
const passwordStep = document.getElementById("passwordStep");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const continueBtn = document.getElementById("continueBtn");
const changeEmailBtn = document.getElementById("changeEmailBtn");
const selectedEmailText = document.getElementById("selectedEmailText");

const togglePasswordBtn = document.getElementById("togglePasswordBtn");
const eyeOpenIcon = document.getElementById("eyeOpenIcon");
const eyeClosedIcon = document.getElementById("eyeClosedIcon");

const emailErrorWrap = document.getElementById("emailErrorWrap");
const emailError = document.getElementById("emailError");
const passwordErrorWrap = document.getElementById("passwordErrorWrap");
const passwordError = document.getElementById("passwordError");

const loggedInSection = document.getElementById("loggedInSection");
const activeUserName = document.getElementById("activeUserName");
const activeUserEmail = document.getElementById("activeUserEmail");
const loginMethodText = document.getElementById("loginMethodText");
const logoutBtn = document.getElementById("logoutBtn");
const authDivider = document.getElementById("authDivider");
const socialAuth = document.getElementById("socialAuth");
const signupPrompt = document.getElementById("signupPrompt");

const googleLoginBtn = document.getElementById("googleLoginBtn");
const otherSocialButtons = document.querySelectorAll(".btn-social:not(#googleLoginBtn)");

function deriveUserName(email, displayName = "") {
  const cleanName = (displayName || "").trim();
  if (cleanName) return cleanName;
  const localPart = (email || "").split("@")[0] || "User";
  return localPart.replace(/[._-]+/g, " ").trim() || "User";
}

function setPasswordVisibility(isVisible) {
  if (!passwordInput || !togglePasswordBtn) return;
  passwordInput.type = isVisible ? "text" : "password";
  togglePasswordBtn.setAttribute("aria-pressed", String(isVisible));
  togglePasswordBtn.setAttribute("aria-label", isVisible ? "Hide password" : "Show password");
  if (eyeOpenIcon) eyeOpenIcon.hidden = isVisible;
  if (eyeClosedIcon) eyeClosedIcon.hidden = !isVisible;
}

function showEmailError(message) {
  if (!emailError || !emailErrorWrap || !emailInput) return;
  emailError.textContent = message;
  emailErrorWrap.hidden = !message;
  emailInput.classList.toggle("input-error", Boolean(message));
}

function showPasswordError(message) {
  if (!passwordError || !passwordErrorWrap || !passwordInput) return;
  passwordError.textContent = message;
  passwordErrorWrap.hidden = !message;
  passwordInput.classList.toggle("input-error", Boolean(message));
}

function validateEmail(rawEmail) {
  const value = rawEmail.trim();
  if (!value) return EMPTY_EMAIL_MSG;
  if (/\s/.test(value)) return INVALID_EMAIL_MSG;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return INVALID_EMAIL_MSG;
  return "";
}

function validatePassword(password) {
  if (!password) return "Please enter your password.";
  if (password.length < 8) return "Password must be at least 8 characters long.";
  return "";
}

function showLoggedInView(user) {
  if (loginForm) loginForm.hidden = true;
  if (authDivider) authDivider.hidden = true;
  if (socialAuth) socialAuth.hidden = true;
  if (signupPrompt) signupPrompt.hidden = true;

  if (loggedInSection) loggedInSection.hidden = false;
  if (activeUserName) activeUserName.textContent = deriveUserName(user.email, user.name);
  if (activeUserEmail) activeUserEmail.textContent = user.email;
  if (loginMethodText) {
    loginMethodText.textContent = `Logged in via ${user.method} at ${new Date(user.loggedInAt).toLocaleTimeString()}`;
  }
}

function showLoginFormView() {
  if (loggedInSection) loggedInSection.hidden = true;
  if (loginForm) loginForm.hidden = false;
  if (authDivider) authDivider.hidden = false;
  if (socialAuth) socialAuth.hidden = false;
  if (signupPrompt) signupPrompt.hidden = false;

  if (passwordStep) passwordStep.hidden = true;
  if (emailStep) emailStep.hidden = false;
  if (passwordInput) passwordInput.value = "";
  setPasswordVisibility(false);
  showEmailError("");
  showPasswordError("");
}

function completeLogin(email, method = "Email and password", displayName = "", redirectToHome = false) {
  const cleanEmail = email.trim().toLowerCase();
  const userSession = {
    name: deriveUserName(cleanEmail, displayName),
    email: cleanEmail,
    method,
    authType: "login",
    loggedInAt: new Date().toISOString()
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(userSession));
  showLoggedInView(userSession);

  if (redirectToHome) {
    window.location.href = "index.html";
  }
}

if (emailStep) emailStep.hidden = false;
if (passwordStep) passwordStep.hidden = true;
setPasswordVisibility(false);

if (togglePasswordBtn && passwordInput) {
  togglePasswordBtn.addEventListener("click", () => {
    const shouldShow = passwordInput.type === "password";
    setPasswordVisibility(shouldShow);
    passwordInput.focus();
  });
}

if (emailInput) {
  emailInput.addEventListener("input", () => {
    if (emailInput.value.trim() === "") {
      showEmailError("");
      return;
    }
    showEmailError(validateEmail(emailInput.value));
  });
}

if (passwordInput) {
  passwordInput.addEventListener("input", () => {
    if (!passwordInput.value) {
      showPasswordError("");
      return;
    }
    showPasswordError(validatePassword(passwordInput.value));
  });
}

if (continueBtn && emailInput) {
  continueBtn.addEventListener("click", () => {
    const err = validateEmail(emailInput.value);
    if (err) {
      showEmailError(err);
      emailInput.focus();
      return;
    }

    showEmailError("");
    if (selectedEmailText) {
      selectedEmailText.textContent = emailInput.value.trim().toLowerCase();
    }
    if (emailStep) emailStep.hidden = true;
    if (passwordStep) passwordStep.hidden = false;
    setPasswordVisibility(false);
    if (passwordInput) passwordInput.focus();
  });
}

if (changeEmailBtn) {
  changeEmailBtn.addEventListener("click", () => {
    if (passwordStep) passwordStep.hidden = true;
    if (emailStep) emailStep.hidden = false;
    if (passwordInput) passwordInput.value = "";
    setPasswordVisibility(false);
    showPasswordError("");
    if (emailInput) emailInput.focus();
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const emailVal =
      (selectedEmailText && selectedEmailText.textContent.trim()) ||
      (emailInput && emailInput.value.trim()) ||
      "";
    const emailErr = validateEmail(emailVal);
    if (emailErr) {
      showEmailError(emailErr);
      if (emailStep) emailStep.hidden = false;
      if (passwordStep) passwordStep.hidden = true;
      return;
    }

    const currentPassword = passwordInput ? passwordInput.value : "";
    const passErr = validatePassword(currentPassword);
    if (passErr) {
      showPasswordError(passErr);
      if (passwordInput) passwordInput.focus();
      return;
    }

    completeLogin(emailVal, "Email and password", "", true);
  });
}

if (googleLoginBtn) {
  googleLoginBtn.addEventListener("click", async () => {
    showEmailError("");
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      if (user && user.email) {
        completeLogin(user.email, "Google", user.displayName || "", true);
      } else {
        showEmailError("Google account se email nahi mila.");
      }
    } catch (error) {
      console.error("Google Login Error:", error);
      showEmailError(`${error.code || "auth-error"}: ${error.message}`);
    }
  });
}

otherSocialButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const provider = btn.dataset.provider || "Social";
    const typedEmail = emailInput ? emailInput.value.trim() : "";
    const isValid = !validateEmail(typedEmail);
    const finalEmail = isValid
      ? typedEmail
      : `user.${provider.toLowerCase()}@gmail.com`;

    completeLogin(finalEmail, provider, "", true);
  });
});

if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    try {
      await signOut(auth);
    } catch (_) {}
    localStorage.removeItem(SESSION_KEY);
    if (emailInput) emailInput.value = "";
    showLoginFormView();
  });
}

onAuthStateChanged(auth, (firebaseUser) => {
  if (firebaseUser && firebaseUser.email) {
    completeLogin(firebaseUser.email, "Google", firebaseUser.displayName || "", false);
    return;
  }

  const savedSession = localStorage.getItem(SESSION_KEY);
  if (savedSession) {
    try {
      const parsed = JSON.parse(savedSession);
      if (parsed && parsed.email) {
        showLoggedInView(parsed);
      }
    } catch (_) {
      localStorage.removeItem(SESSION_KEY);
    }
  }
});
