(() => {
  const url = window.ASDGA_SUPABASE_URL || "";
  const anonKey = window.ASDGA_SUPABASE_ANON_KEY || "";
  const configured = Boolean(window.supabase && url.startsWith("https://") &&
    !url.includes("PASTE_") && anonKey && !anonKey.includes("PASTE_"));

  const client = configured ? window.supabase.createClient(url, anonKey) : null;
  const $ = id => document.getElementById(id);
  const modal = $("accountModal");
  const authMessage = $("authMessage");
  let authMode = "signin";

  window.asdga = {
    client,
    configured,
    user: null,
    profile: null,
    async accessToken() {
      if (!client) return null;
      const result = await client.auth.getSession();
      return result.data.session ? result.data.session.access_token : null;
    },
    async refreshUser() {
      if (!client) {
        this.user = null;
        this.profile = null;
        updateAccountUI();
        return;
      }
      const result = await client.auth.getUser();
      this.user = result.data.user || null;
      this.profile = null;
      if (this.user) {
        const profileResult = await client.from("profiles")
          .select("username, role").eq("id", this.user.id).maybeSingle();
        this.profile = profileResult.data || null;
      }
      updateAccountUI();
    },
    async submitScore(score, mode, anonymous) {
      const token = await this.accessToken();
      if (!token) {
        setMessage("Sign in to submit scores to the global leaderboard.");
        return;
      }
      const response = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
        body: JSON.stringify({ score, mode, anonymous })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Score could not be saved.");
      await window.loadLeaderboard();
    }
  };

  function setMessage(message) { $("message").textContent = message; }
  function setAuthMessage(message) { authMessage.textContent = message; }

  function setAuthMode(mode) {
    authMode = mode;
    const signingUp = mode === "signup";
    $("accountTitle").textContent = signingUp ? "Create your account" : "Welcome back";
    $("usernameWrap").classList.toggle("hidden", !signingUp);
    $("signInButton").classList.toggle("hidden", signingUp);
    $("signUpButton").classList.toggle("hidden", !signingUp);
    $("authModeButton").textContent = signingUp
      ? "Already have an account? Sign in"
      : "Need an account? Create one";
    $("password").autocomplete = signingUp ? "new-password" : "current-password";
    setAuthMessage("");
  }

  function updateAccountUI() {
    const signedIn = Boolean(window.asdga.user);
    $("accountButton").textContent = signedIn ? "My account" : "Account";
    $("authForms").classList.toggle("hidden", signedIn);
    $("signedInPanel").classList.toggle("hidden", !signedIn);
    $("signedInAs").textContent = signedIn
      ? "Signed in as " + (window.asdga.profile && window.asdga.profile.username
        ? window.asdga.profile.username : window.asdga.user.email)
      : "";
    $("playerName").value = window.asdga.profile && window.asdga.profile.username
      ? window.asdga.profile.username : "";
    $("playerName").disabled = true;
    $("adminPanel").classList.toggle("hidden", !window.asdga.profile || window.asdga.profile.role !== "admin");
    if (!window.asdga.configured) {
      $("boardMessage").textContent = "Add your Supabase settings to enable accounts and the global leaderboard.";
    }
  }

  $("accountButton").addEventListener("click", () => {
    modal.classList.remove("hidden");
    setAuthMessage(window.asdga.configured ? "" : "Accounts aren't configured yet. Add your Supabase settings first.");
  });
  $("closeModal").addEventListener("click", () => modal.classList.add("hidden"));
  modal.addEventListener("click", event => {
    if (event.target === modal) modal.classList.add("hidden");
  });
  $("authModeButton").addEventListener("click", () => {
    setAuthMode(authMode === "signin" ? "signup" : "signin");
  });

  $("signUpButton").addEventListener("click", async () => {
    if (!client) return setAuthMessage("Supabase isn't configured yet. Add your Supabase settings first.");
    const email = $("email").value.trim();
    const password = $("password").value;
    const username = $("username").value.trim();
    if (!email) return setAuthMessage("Enter your email address.");
    if (!username || username.length > 16) return setAuthMessage("Choose a username from 1 to 16 characters.");
    if (password.length < 8) return setAuthMessage("Use a password with at least 8 characters.");
    $("signUpButton").disabled = true;
    setAuthMessage("Creating account...");
    try {
      const result = await client.auth.signUp({
        email,
        password,
        options: { data: { username: username } }
      });
      if (result.error) throw result.error;
      if (result.data.session) {
        await window.asdga.refreshUser();
        setAuthMessage("Account created. You're signed in.");
      } else {
        setAuthMessage("Account created. Check your email to confirm it, then sign in.");
        setAuthMode("signin");
      }
    } catch (error) {
      setAuthMessage(error.message || "Couldn't create your account. Try again.");
    } finally {
      $("signUpButton").disabled = false;
    }
  });

  $("signInButton").addEventListener("click", async () => {
    if (!client) return setAuthMessage("Supabase isn't configured yet. Add your Supabase settings first.");
    const email = $("email").value.trim();
    const password = $("password").value;
    if (!email || !password) return setAuthMessage("Enter your email and password.");
    $("signInButton").disabled = true;
    setAuthMessage("Signing in...");
    try {
      const result = await client.auth.signInWithPassword({ email: email, password: password });
      if (result.error) throw result.error;
      await window.asdga.refreshUser();
      setAuthMessage("Signed in successfully.");
    } catch (error) {
      setAuthMessage(error.message || "Couldn't sign in. Check your details and try again.");
    } finally {
      $("signInButton").disabled = false;
    }
  });

  $("signOutButton").addEventListener("click", async () => {
    if (client) {
      const result = await client.auth.signOut();
      if (result.error) return setAuthMessage(result.error.message);
    }
    await window.asdga.refreshUser();
    setAuthMode("signin");
    setAuthMessage("Signed out.");
  });

  $("playButton").addEventListener("click", () => {
    $("gameScreen").classList.remove("hidden");
    document.querySelectorAll("main > section:not(#gameScreen)").forEach(section => section.classList.add("hidden"));
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.loadLeaderboard();
  });
  $("backButton").addEventListener("click", () => {
    $("gameScreen").classList.add("hidden");
    document.querySelectorAll("main > section:not(#gameScreen)").forEach(section => section.classList.remove("hidden"));
    $("gameScreen").scrollIntoView({ behavior: "smooth" });
  });

  window.loadLeaderboard = async () => {
    const board = $("leaderboard");
    if (!window.asdga.configured) {
      board.innerHTML = "<li>Leaderboard unavailable until Supabase is configured.</li>";
      return;
    }
    try {
      const response = await fetch("/api/scores");
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not load scores.");
      board.replaceChildren();
      if (!result.scores || !result.scores.length) {
        board.innerHTML = "<li>No scores yet. Be the first.</li>";
        return;
      }
      result.scores.forEach((entry, index) => {
        const li = document.createElement("li");
        const date = new Date(entry.created_at).toLocaleDateString();
        li.textContent = (index + 1) + ". " + entry.display_name + " — " + entry.score +
          " (" + entry.mode + ") · " + date;
        board.appendChild(li);
      });
      $("boardMessage").textContent = "Top 10 global scores.";
    } catch (error) {
      board.innerHTML = "<li>Couldn't load scores.</li>";
      $("boardMessage").textContent = error.message || "Try again later.";
    }
  };
  $("refreshBoard").addEventListener("click", window.loadLeaderboard);

  function loadCustomGames() {
    const list = $("customGameList");
    list.replaceChildren();
    // Replace this example URL with your own game link.
    const savedGames = localStorage.getItem("asdga-custom-games");
    let games = [];
    try {
      games = savedGames === null
        ? [{ name: "Your game", url: "https://example.com" }]
        : JSON.parse(savedGames);
      if (!Array.isArray(games)) games = [];
    } catch (error) {
      games = [];
    }
    if (!games.length) {
      const empty = document.createElement("p");
      empty.className = "muted small";
      empty.textContent = "No custom links added yet.";
      list.appendChild(empty);
      return;
    }
    games.forEach((game, index) => {
      const item = document.createElement("div");
      item.className = "custom-game-item";
      const link = document.createElement("a");
      link.href = game.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = game.name;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "secondary remove-game";
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", "Remove " + game.name);
      remove.addEventListener("click", () => {
        games.splice(index, 1);
        localStorage.setItem("asdga-custom-games", JSON.stringify(games));
        loadCustomGames();
      });
      item.append(link, remove);
      list.appendChild(item);
    });
  }

  $("customGameForm").addEventListener("submit", event => {
    event.preventDefault();
    const name = $("customGameName").value.trim();
    const rawUrl = $("customGameUrl").value.trim();
    let parsed;
    try {
      parsed = new URL(rawUrl);
    } catch (error) {
      $("customGameMessage").textContent = "Enter a valid website URL.";
      return;
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      $("customGameMessage").textContent = "Only http and https links are allowed.";
      return;
    }
    if (!name) {
      $("customGameMessage").textContent = "Give your link a name first.";
      return;
    }
    let games = [];
    try {
      games = JSON.parse(localStorage.getItem("asdga-custom-games") || "[]");
      if (!Array.isArray(games)) games = [];
    } catch (error) {
      games = [];
    }
    games.push({ name: name.slice(0, 40), url: parsed.href });
    try {
      localStorage.setItem("asdga-custom-games", JSON.stringify(games));
      $("customGameName").value = "";
      $("customGameUrl").value = "";
      $("customGameMessage").textContent = "Game link added.";
      loadCustomGames();
    } catch (error) {
      $("customGameMessage").textContent = "Couldn't save this link in your browser.";
    }
  });

  window.asdga.setMessage = setMessage;
  setAuthMode("signin");
  loadCustomGames();
  window.asdga.refreshUser().then(window.loadLeaderboard);
  if (client) client.auth.onAuthStateChange(() => {
    window.asdga.refreshUser();
  });
})();