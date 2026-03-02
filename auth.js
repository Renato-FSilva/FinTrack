const supabaseUrl = "https://fxwnswjrfclfastbczph.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ4d25zd2pyZmNsZmFzdGJjenBoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE2MTQwNzIsImV4cCI6MjA4NzE5MDA3Mn0.pB5meiB-UrhCZV6seiAlA1zEA2Rp9TJ2s7Y1LBVAjV0";

const client = supabase.createClient(supabaseUrl, supabaseKey);

async function registrar() {
  const email = document.getElementById("email").value;
  const senha = document.getElementById("senha").value;

  const { error } = await client.auth.signUp({
    email,
    password: senha,
  });

  if (error) alert(error.message);
  else alert("Conta criada!");
}

async function login() {
  const email = document.getElementById("email").value;
  const senha = document.getElementById("senha").value;

  const { error } = await client.auth.signInWithPassword({
    email,
    password: senha,
  });

  if (error) {
    alert(error.message);
  } else {
    window.location.href = "index.html";
  }
}

async function recuperarSenha() {
  const email = document.getElementById("email").value;

  if (!email) {
    alert("Digite seu email primeiro.");
    return;
  }

  const { error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo: "http://localhost:5500/reset.html",
  });

  if (error) {
    alert(error.message);
  } else {
    alert("Email de recuperação enviado!");
  }
}

async function logout() {
  await client.auth.signOut();
  location.reload();
}

async function verificarUsuario() {
  const { data } = await client.auth.getUser();

  if (data.user) {
    document.getElementById("auth").style.display = "none";
    document.getElementById("app").style.display = "block";
    carregarRegistros();
  }
}

verificarUsuario();
