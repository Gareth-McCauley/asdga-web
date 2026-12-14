(() => {
  const url = window.ASDGA_SUPABASE_URL;
  const anonKey = window.ASDGA_SUPABASE_ANON_KEY;
  const configured = window.supabase && url.startsWith("https://") &&
    !url.includes("PASTE_") && anonKey && !anonKey.includes("PASTE_");

  const client = configured
    ? window.supabase.createClient(url, anonKey)
    : null;

  window.asdga = {
    client,
    configured,
    user: null,
    profile: null,
    async accessToken() {
      if (!client) return null;
      const { data } = await client.auth.getSession();
      return data.session?.access_token || null;
    },
    async refreshUser() {
      if (!client) {
        this.user = null;
        this.profile = null;
        updateAccountUI();
        return;
      }
      const { data } = await client.auth.getUser();
      this.user = data.user || null;
      this.profile = null;
      if (this.user) {
        const { data: profile } = await client
          .from("profiles").select("username, role").eq("id", this.user.id).maybeSingle();
        this.profile = profile || null;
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
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ score, mode, anonymous })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Score could not be saved.");
      await window.loadLeaderboard();
    }
  };

  const $ = id => document.getElementById(id);
  const modal = $("accountModal");
  const authMessage = $("authMessage");

  function setMessage(message) { $("message").textContent = message; }
  function setAuthMessage(message) { authMessage.textContent = message; }

  function updateAccountUI() {
    const signedIn = Boolean(window.asdga.user);
    $("accountButton").textContent = signedIn ? "My account" : "Account";
    $("authForms").classList.toggle("hidden", signedIn);
    $("signedInPanel").classList.toggle("hidden", !signedIn);
    $("signedInAs").textContent = signedIn
      ? `Signed in as ${window.asdga.profile?.username || window.asdga.user.email}`
      : "";
    $("playerName").value = window.asdga.profile?.username || "";
    $("playerName").disabled = true;
    $("adminPanel").classList.toggle("hidden", window.asdga.profile?.role !== "admin");
    if (!window.asdga.configured) {
      $("boardMessage").textContent = "Add your Supabase settings to enable accounts and the global leaderboard.";
    }
  }

  $("accountButton").addEventListener("click", () => {
    modal.classList.remove("hidden");
    setAuthMessage(window.asdga.configured ? "" : "Accounts aren't configured yet. Follow SETUP.md first.");
  });
  $("closeModal").addEventListener("click", () => modal.classList.add("hidden"));
  modal.addEventListener("click", e => { if (e.target === modal) modal.classList.add("hidden"); });

  $("signUpButton").addEventListener("click", async () => {
    if (!client) return setAuthMessage("Supabase isn't configured yet. Follow SETUP.md.");
    const email = $("email").value.trim();
    const password = $("password").value;
    const username = $("username").value.trim();
    if (!username || username.length > 16) return setAuthMessage("Choose a username (1 to 16 characters).");
    if (password.length < 8) return setAuthMessage("Use a password with at least 8 characters.");
    setAuthMessage("Creating account...");
    const { data, error } = await client.auth.signUp({
      email, password, options: { data: { username } }
    });
    if (error) return setAuthMessage(error.message);
    if (data.session) {
      await window.asdga.refreshUser();
      setAuthMessage("Account created. You're signed in.");
    } else {
      setAuthMessage("Check your email to confirm your account, then sign in.");
    }
  });

  $("signInButton").addEventListener("click", async () => {
    if (!client) return setAuthMessage("Supabase isn't configured yet. Follow SETUP.md.");
    setAuthMessage("Signing in...");
    const { error } = await client.auth.signInWithPassword({
      email: $("email").value.trim(),
      password: $("password").value
    });
    if (error) return setAuthMessage(error.message);
    await window.asdga.refreshUser();
    setAuthMessage("Signed in successfully.");
  });

  $("signOutButton").addEventListener("click", async () => {
    if (client) await client.auth.signOut();
    await window.asdga.refreshUser();
    setAuthMessage("Signed out.");
  });

  $("playButton").addEventListener("click", () => {
    $("gameScreen").classList.remove("hidden");
    document.querySelectorAll("main > section:not(#gameScreen)").forEach(s => s.classList.add("hidden"));
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.loadLeaderboard();
  });
  $("backButton").addEventListener("click", () => {
    $("gameScreen").classList.add("hidden");
    document.querySelectorAll("main > section:not(#gameScreen)").forEach(s => s.classList.remove("hidden"));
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
      if (!response.ok) throw new Error(result.error);
      board.replaceChildren();
      if (!result.scores.length) {
        board.innerHTML = "<li>No scores yet. Be the first.</li>";
        return;
      }
      result.scores.forEach((entry, index) => {
        const li = document.createElement("li");
        const date = new Date(entry.created_at).toLocaleDateString();
        li.textContent = `${index + 1}. ${entry.display_name} — ${entry.score} (${entry.mode}) · ${date}`;
        board.appendChild(li);
      });
      $("boardMessage").textContent = "Top 10 global scores.";
    } catch (error) {
      board.innerHTML = "<li>Couldn't load scores.</li>";
      $("boardMessage").textContent = error.message || "Try again later.";
    }
  };
  $("refreshBoard").addEventListener("click", window.loadLeaderboard);

  window.asdga.setMessage = setMessage;
  window.asdga.refreshUser().then(window.loadLeaderboard);
  if (client) client.auth.onAuthStateChange(() => {
    setTimeout(() => window.asdga.refreshUser(), 0);
  });
})();
