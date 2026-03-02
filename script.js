let grafico;
let graficoMensal;
let graficoLinha;

const supabaseUrl = "https://fxwnswjrfclfastbczph.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ4d25zd2pyZmNsZmFzdGJjenBoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE2MTQwNzIsImV4cCI6MjA4NzE5MDA3Mn0.pB5meiB-UrhCZV6seiAlA1zEA2Rp9TJ2s7Y1LBVAjV0";

// Criar cliente
const client = window.supabase.createClient(supabaseUrl, supabaseKey);

async function logout() {
  await client.auth.signOut();
  window.location.href = "login.html";
}

async function verificarUsuario() {
  const { data } = await client.auth.getUser();

  if (!data.user) {
    window.location.href = "login.html";
  }
}

verificarUsuario();

// =========================
// ADICIONAR REGISTRO
// =========================
async function adicionarRegistro() {
  const { data: userData } = await client.auth.getUser();
  const user = userData.user;

  const descricao = document.getElementById("descricao").value;
  const valor = parseFloat(document.getElementById("valor").value);
  const tipo = document.getElementById("tipo").value;
  const mes = document.getElementById("mes").value;

  const { error } = await client.from("registros").insert([
    {
      descricao,
      valor,
      tipo,
      mes,
      user_id: user.id,
    },
  ]);

  if (error) {
    console.log(error);
    alert("Erro ao salvar");
  } else {
    carregarRegistros();
  }
}

// =========================
// CARREGAR REGISTROS
// =========================
async function carregarRegistros() {
  const filtroMes = document.getElementById("filtroMes").value;

  let query = client
    .from("registros")
    .select("*")
    .order("created_at", { ascending: true });

  if (filtroMes !== "Todos") {
    query = query.eq("mes", filtroMes);
  }

  const { data, error } = await query;

  if (error) {
    console.error(error);
    return;
  }

  const lista = document.getElementById("lista");
  lista.innerHTML = "";

  let totalReceita = 0;
  let totalDespesa = 0;

  const meses = {};
  const evolucao = [];

  data.forEach((item, index) => {
    const li = document.createElement("li");

    li.style.animationDelay = `${index * 0.05}s`;

    li.innerHTML = `
  <span>${item.tipo} - ${item.descricao} - R$ ${item.valor}</span>
  <button class="danger" onclick="excluirRegistro(${item.id})">Excluir</button>
`;
    lista.appendChild(li);

    // Totais
    if (item.tipo === "Receita") {
      totalReceita += item.valor;
    } else {
      totalDespesa += item.valor;
    }

    // Agrupar por mês
    if (!meses[item.mes]) {
      meses[item.mes] = { receita: 0, despesa: 0 };
    }

    if (item.tipo === "Receita") {
      meses[item.mes].receita += item.valor;
    } else {
      meses[item.mes].despesa += item.valor;
    }

    // Evolução acumulada
    evolucao.push(totalReceita - totalDespesa);
  });

  const saldo = totalReceita - totalDespesa;

  document.getElementById("totalReceita").innerText =
    "R$ " + totalReceita.toFixed(2);

  document.getElementById("totalDespesa").innerText =
    "R$ " + totalDespesa.toFixed(2);

  document.getElementById("saldoTotal").innerText = "R$ " + saldo.toFixed(2);

  // 💰 PORCENTAGEM
  const totalGeral = totalReceita + totalDespesa;
  const porcentagemReceita =
    totalGeral > 0 ? ((totalReceita / totalGeral) * 100).toFixed(1) : 0;

  // Atualizar gráfico pizza com %
  const ctx = document.getElementById("graficoFinanceiro");

  if (grafico) grafico.destroy();

  grafico = new Chart(ctx, {
    type: "pie",
    data: {
      labels: [
        `Receitas (${porcentagemReceita}%)`,
        `Despesas (${100 - porcentagemReceita}%)`,
      ],
      datasets: [
        {
          data: [totalReceita, totalDespesa],
          backgroundColor: [
            "#ff6a00", // Laranja Los Grandes
            "#111111", // Preto
          ],
          borderColor: "#ffffff",
          borderWidth: 2,
        },
      ],
    },
    options: {
      plugins: {
        legend: {
          labels: {
            color: "#ffffff",
            font: {
              family: "Orbitron",
              size: 12,
            },
          },
        },
      },
      animation: {
        duration: 1500,
        easing: "easeOutQuart",
      },
    },
  });

  // 📊 GRÁFICO MENSAL (BARRAS)
  const mesesLabels = Object.keys(meses);
  const receitasMes = mesesLabels.map((m) => meses[m].receita);
  const despesasMes = mesesLabels.map((m) => meses[m].despesa);

  if (graficoMensal) graficoMensal.destroy();

  graficoMensal = new Chart(document.getElementById("graficoMensal"), {
    type: "bar",
    data: {
      labels: mesesLabels,
      datasets: [
        {
          label: "Receitas",
          data: receitasMes,
          backgroundColor: "#ff6a00",
        },
        {
          label: "Despesas",
          data: despesasMes,
          backgroundColor: "#2a2a2a",
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          labels: {
            color: "#ffffff",
            font: {
              family: "Orbitron",
            },
          },
        },
      },
      scales: {
        x: {
          ticks: { color: "#ffffff" },
          grid: { color: "#333" },
        },
        y: {
          ticks: { color: "#ffffff" },
          grid: { color: "#333" },
        },
      },
      animation: {
        duration: 1500,
        easing: "easeOutQuart",
      },
    },
  });

  // 📈 GRÁFICO DE EVOLUÇÃO (LINHA)
  if (graficoLinha) graficoLinha.destroy();

  graficoLinha = new Chart(document.getElementById("graficoLinha"), {
    type: "line",
    data: {
      labels: evolucao.map((_, i) => i + 1),
      datasets: [
        {
          label: "Evolução do Saldo",
          data: evolucao,
          borderColor: "#ff6a00",
          backgroundColor: "rgba(255,106,0,0.2)",
          borderWidth: 3,
          pointBackgroundColor: "#ff6a00",
          pointRadius: 5,
          tension: 0.4,
          fill: true,
        },
      ],
    },
    options: {
      plugins: {
        legend: {
          labels: {
            color: "#ffffff",
            font: {
              family: "Orbitron",
            },
          },
        },
      },
      scales: {
        x: {
          ticks: { color: "#ffffff" },
          grid: { color: "#333" },
        },
        y: {
          ticks: { color: "#ffffff" },
          grid: { color: "#333" },
        },
      },
      animation: {
        duration: 1800,
        easing: "easeOutQuart",
      },
    },
  });

  const saldoElemento = document.getElementById("saldoTotal");

  if (saldo >= 0) {
    saldoElemento.style.color = "#00ff88";
    saldoElemento.style.textShadow = "0 0 10px #00ff88, 0 0 20px #00ff88";
  } else {
    saldoElemento.style.color = "#ff3c3c";
    saldoElemento.style.textShadow = "0 0 10px #ff3c3c";
  }
}

// =========================
// EXCLUIR REGISTRO
// =========================
async function excluirRegistro(id) {
  const { error } = await client.from("registros").delete().eq("id", id);

  if (error) {
    console.error("Erro ao excluir:", error);
    alert("Erro ao excluir registro");
  } else {
    carregarRegistros();
  }
}

// Tornar funções globais (IMPORTANTE)
window.adicionarRegistro = adicionarRegistro;
window.excluirRegistro = excluirRegistro;

// Carregar ao iniciar
carregarRegistros();
