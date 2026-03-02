const supabaseUrl = "https://fxwnswjrfclfastbczph.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ4d25zd2pyZmNsZmFzdGJjenBoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE2MTQwNzIsImV4cCI6MjA4NzE5MDA3Mn0.pB5meiB-UrhCZV6seiAlA1zEA2Rp9TJ2s7Y1LBVAjV0";

const client = supabase.createClient(supabaseUrl, supabaseKey);

async function atualizarSenha() {
  const novaSenha = document.getElementById("novaSenha").value;

  if (!novaSenha) {
    alert("Digite a nova senha.");
    return;
  }

  const { error } = await client.auth.updateUser({
    password: novaSenha,
  });

  if (error) {
    alert(error.message);
  } else {
    alert("Senha atualizada com sucesso!");
    window.location.href = "login.html";
  }
}
