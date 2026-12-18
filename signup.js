import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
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
const USERS_KEY = "spotify_clone_users";
const EMPTY_EMAIL_MSG = "Please enter your email address.";
const INVALID_EMAIL_MSG =
  "This email is invalid. Make sure it's written like example@email.com";

const signupForm = document.getElementById("signupForm");
const emailStep = document.getElementById("emailStep");
const passwordStep = document.getElementById("passwordStep");

const emailInput = document.getElementById("signupEmail");
const passwordInput = document.getElementById("signupPassword");
const nextBtn = document.getElementById("nextBtn");
const changeEmailBtn = document.getElementById("changeEmailBtn");
const selectedEmailText = document.getElementById("selectedEmailText");

const emailErrorWrap = document.getElementById("emailErrorWrap");
const emailError = document.getElementById("emailError");
const passwordErrorWrap = document.getElementById("passwordErrorWrap");
const passwordError = document.getElementById("passwordError");

const togglePasswordBtn = document.getElementById("togglePasswordBtn");
const eyeOpenIcon = document.getElementById("eyeOpenIcon");
const eyeClosedIcon = document.getElementById("eyeClosedIcon");

const signedUpSection = document.getElementById("signedUpSection");
const activeUserEmail = document.getElementById("activeUserEmail");
const signupMethodText = document.getElementById("signupMethodText");
const logoutBtn = document.getElementById("logoutBtn");

const authDivider = document.getElementById("authDivider");
const socialAuth = document.getElementById("socialAuth");
const loginPrompt = document.getElementById("loginPrompt");

const googleSignupBtn = document.getElementById("googleSignupBtn");
const appleSignupBtn = document.getElementById("appleSignupBtn");

function deriveUserName(email, displayName = "") {
  const cleanName = (displayName || "").trim();
  if (cleanName) return cleanName;
  const localPart = (email || "").split("@")[0] || "User";
  return localPart.replace(/[._-]+/g, " ").trim() || "User";
}

function getSavedUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch (_) {
    return [];
  }
}

function getSavedSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  } catch (_) {
    return null;
  }
}

function setPasswordVisibility(isVisible) {
  if (!passwordInput || !togglePasswordBtn) return;
  passwordInput.type = isVisible ? "text" : "password";
  togglePasswordBtn.setAttribute("aria-pressed", String(isVisible));
  togglePasswordBtn.setAttribute(
    "aria-label",
    isVisible ? "Hide password" : "Show password"
  );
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
  if (password.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  return "";
}

function showSignedUpView(user) {
  if (signupForm) signupForm.hidden = true;
  if (authDivider) authDivider.hidden = true;
  if (socialAuth) socialAuth.hidden = true;
  if (loginPrompt) loginPrompt.hidden = true;

  if (signedUpSection) signedUpSection.hidden = false;
  if (activeUserEmail) activeUserEmail.textContent = user.email;
  if (logoutBtn) logoutBtn.textContent = "Sign out";
  if (signupMethodText) {
    const timeText = user.loggedInAt
      ? ` at ${new Date(user.loggedInAt).toLocaleTimeString()}`
      : "";
    signupMethodText.textContent = `Signed up via ${user.method}${timeText}`;
  }
}

function showSignupFormView() {
  if (signedUpSection) signedUpSection.hidden = true;
  if (signupForm) signupForm.hidden = false;
  if (authDivider) authDivider.hidden = false;
  if (socialAuth) socialAuth.hidden = false;
  if (loginPrompt) loginPrompt.hidden = false;

  if (passwordStep) passwordStep.hidden = true;
  if (emailStep) emailStep.hidden = false;
  if (passwordInput) passwordInput.value = "";
  setPasswordVisibility(false);
  showEmailError("");
  showPasswordError("");
}

function resolveOriginalIdentity(cleanEmail, firebaseUid = "", displayName = "") {
  const savedSession = getSavedSession();
  const savedUsers = getSavedUsers();
  const existingUser = savedUsers.find(
    (u) => (u.email || "").toLowerCase() === cleanEmail
  );

  const sameSession =
    savedSession && (savedSession.email || "").toLowerCase() === cleanEmail
      ? savedSession
      : null;

  const uid =
    firebaseUid ||
    existingUser?.uid ||
    sameSession?.uid ||
    savedSession?.uid ||
    "";

  const name =
    (displayName || "").trim() ||
    existingUser?.name ||
    sameSession?.name ||
    deriveUserName(cleanEmail, "");

  return { uid, name };
}

function completeSignup(
  email,
  method = "Email and password",
  displayName = "",
  firebaseUid = "",
  redirectToHome = false
) {
  const cleanEmail = email.trim().toLowerCase();
  const identity = resolveOriginalIdentity(cleanEmail, firebaseUid, displayName);

  const userSession = {
    uid: identity.uid,
    name: identity.name,
    email: cleanEmail,
    method,
    authType: "signup",
    loggedInAt: new Date().toISOString()
  };

  const users = getSavedUsers();
  const idx = users.findIndex((u) => (u.email || "").toLowerCase() === cleanEmail);
  if (idx >= 0) {
    users[idx] = { ...users[idx], ...userSession };
  } else {
    users.push(userSession);
  }

  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  localStorage.setItem(SESSION_KEY, JSON.stringify(userSession));
  showSignedUpView(userSession);

  if (redirectToHome) {
    window.location.href = "index.html";
  }
}

if (emailStep) emailStep.hidden = false;
if (passwordStep) passwordStep.hidden = true;
setPasswordVisibility(false);

togglePasswordBtn?.addEventListener("click", () => {
  if (!passwordInput) return;
  const shouldShow = passwordInput.type === "password";
  setPasswordVisibility(shouldShow);
  passwordInput.focus();
});

emailInput?.addEventListener("input", () => {
  if (emailInput.value.trim() === "") {
    showEmailError("");
    return;
  }
  showEmailError(validateEmail(emailInput.value));
});

passwordInput?.addEventListener("input", () => {
  if (!passwordInput.value) {
    showPasswordError("");
    return;
  }
  showPasswordError(validatePassword(passwordInput.value));
});

nextBtn?.addEventListener("click", () => {
  if (!emailInput) return;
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
  passwordInput?.focus();
});

changeEmailBtn?.addEventListener("click", () => {
  if (passwordStep) passwordStep.hidden = true;
  if (emailStep) emailStep.hidden = false;
  if (passwordInput) passwordInput.value = "";
  setPasswordVisibility(false);
  showPasswordError("");
  emailInput?.focus();
});

signupForm?.addEventListener("submit", async (e) => {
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
    passwordInput?.focus();
    return;
  }

  showPasswordError("");
  const cleanEmail = emailVal.trim().toLowerCase();

  try {
    const cred = await createUserWithEmailAndPassword(
      auth,
      cleanEmail,
      currentPassword
    );
    const fbUser = cred.user;
    completeSignup(
      fbUser.email || cleanEmail,
      "Email and password",
      fbUser.displayName || "",
      fbUser.uid || "",
      true
    );
  } catch (error) {
    if (error?.code === "auth/email-already-in-use") {
      completeSignup(cleanEmail, "Email and password", "", "", true);
      return;
    }
    showPasswordError(`${error?.code || "auth-error"}: ${error?.message || "Signup failed."}`);
  }
});

googleSignupBtn?.addEventListener("click", async () => {
  showEmailError("");
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    if (user && user.email) {
      completeSignup(
        user.email,
        "Google",
        user.displayName || "",
        user.uid || "",
        true
      );
    } else {
      showEmailError("Google account se email nahi mila.");
    }
  } catch (error) {
    console.error("Google Signup Error:", error);
    showEmailError(`${error.code || "auth-error"}: ${error.message}`);
  }
});

appleSignupBtn?.addEventListener("click", () => {
  const provider = appleSignupBtn.dataset.provider || "Apple";
  const typedEmail = emailInput ? emailInput.value.trim() : "";
  const savedSession = getSavedSession();
  const isValid = !validateEmail(typedEmail);
  const finalEmail = isValid
    ? typedEmail
    : savedSession?.email || `user.${provider.toLowerCase()}@gmail.com`;

  completeSignup(finalEmail, provider, savedSession?.name || "", savedSession?.uid || "", true);
});

logoutBtn?.addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (_) {}
  localStorage.removeItem(SESSION_KEY);
  if (emailInput) emailInput.value = "";
  showSignupFormView();
});

onAuthStateChanged(auth, (firebaseUser) => {
  if (firebaseUser && firebaseUser.email) {
    const saved = getSavedSession();
    const cleanEmail = firebaseUser.email.trim().toLowerCase();
    const identity = resolveOriginalIdentity(
      cleanEmail,
      firebaseUser.uid || "",
      firebaseUser.displayName || ""
    );

    const session = {
      uid: identity.uid,
      name: identity.name,
      email: cleanEmail,
      method: saved?.method || "Google",
      authType: saved?.authType || "signup",
      loggedInAt: saved?.loggedInAt || new Date().toISOString()
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    showSignedUpView(session);
    return;
  }

  const savedSession = getSavedSession();
  if (savedSession && savedSession.email) {
    showSignedUpView(savedSession);
  }
});
