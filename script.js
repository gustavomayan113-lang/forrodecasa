const $ = (selector) => document.querySelector(selector);

const defaultData = {
  teacher: "[NOME DO PROFESSOR]",
  schedule: "SEGUNDA-FEIRA|Forró iniciante|19h às 20h\nQUARTA-FEIRA|Forró intermediário|19h às 20h\nSÁBADO|Prática de dança|16h às 17h",
  price: "R$ 120",
  welcome: "O melhor do forró começa em casa. Explore e venha dançar com a gente!"
};

function getSiteData() {
  try { return { ...defaultData, ...JSON.parse(localStorage.getItem("forroDeCasaData") || "{}") }; }
  catch { return { ...defaultData }; }
}
function renderSiteData() {
  const data = getSiteData();
  const teacher = document.querySelector(".teacher-name strong");
  if (teacher) teacher.textContent = data.teacher.startsWith("[") ? `Professor ${data.teacher}` : data.teacher;
  const rows = document.querySelector(".schedule-panel");
  if (rows) {
    const head = rows.querySelector(".schedule-panel-head");
    const price = rows.querySelector(".price-box");
    rows.querySelectorAll(".schedule-row").forEach(row => row.remove());
    data.schedule.split("\n").filter(Boolean).forEach(line => {
      const [day, lesson, time] = line.split("|");
      const row = document.createElement("div");
      row.className = "schedule-row";
      [day || "DIA A DEFINIR", lesson || "Aula de forró", time || "Consulte"].forEach((value, index) => {
        const el = document.createElement(index === 1 ? "strong" : "span");
        if (index === 0) el.className = "day";
        if (index === 2) el.className = "time";
        el.textContent = value;
        row.appendChild(el);
      });
      rows.insertBefore(row, price);
    });
  }
  const priceEl = document.querySelector(".price-box strong");
  if (priceEl) priceEl.innerHTML = `${escapeHTML(data.price)}<span>/mês</span>`;
  const welcomeText = document.querySelector(".welcome-toast div span");
  if (welcomeText) welcomeText.textContent = data.welcome;
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
}

$("#year").textContent = new Date().getFullYear();

const menuToggle = $("#menuToggle");
const nav = $("#nav");
menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

// Mensagem de boas-vindas: aparece uma vez por sessão do navegador.
const welcomeToast = $("#welcomeToast");
if (!sessionStorage.getItem("forroWelcomeSeen")) {
  setTimeout(() => welcomeToast.classList.add("show"), 1100);
  sessionStorage.setItem("forroWelcomeSeen", "1");
}
$("#closeWelcome").addEventListener("click", () => welcomeToast.classList.remove("show"));

$("#signupForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const name = form.get("name").trim();
  const phone = form.get("phone").trim();
  const age = form.get("age") || "Não informado";
  const experience = form.get("experience");
  const availability = form.get("availability");
  const message = `Olá! Tenho interesse nas aulas do Forró de Casa.\n\nNome: ${name}\nWhatsApp: ${phone}\nIdade: ${age}\nExperiência: ${experience}\nDisponibilidade: ${availability}\n\nGostaria de receber mais informações.`;
  $("#formFeedback").textContent = "Abrindo o WhatsApp para você confirmar o envio...";
  window.open(`https://wa.me/5571981163031?text=${encodeURIComponent(message)}`, "_blank", "noopener");
});

// Painel demonstrativo. Para uso público real, implemente autenticação e banco de dados no servidor.
const modal = $("#adminModal");
const openAdmin = () => { modal.classList.add("open"); modal.setAttribute("aria-hidden", "false"); };
const closeAdmin = () => { modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true"); };
$("#adminOpen").addEventListener("click", openAdmin);
$("#adminClose").addEventListener("click", closeAdmin);
$("#adminBackdrop").addEventListener("click", closeAdmin);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeAdmin(); });

$("#adminLogin").addEventListener("submit", event => {
  event.preventDefault();
  const status = $("#adminStatus");
  if ($("#adminPassword").value !== "forro123") {
    status.textContent = "Senha incorreta. Confira a senha de demonstração.";
    return;
  }
  $("#adminLogin").hidden = true;
  $("#adminEditor").hidden = false;
  const data = getSiteData();
  $("#editTeacher").value = data.teacher;
  $("#editSchedule").value = data.schedule;
  $("#editPrice").value = data.price;
  $("#editWelcome").value = data.welcome;
  status.textContent = "Acesso liberado. Edite os campos e salve.";
});
$("#saveAdmin").addEventListener("click", () => {
  const data = {
    teacher: $("#editTeacher").value.trim() || defaultData.teacher,
    schedule: $("#editSchedule").value.trim() || defaultData.schedule,
    price: $("#editPrice").value.trim() || defaultData.price,
    welcome: $("#editWelcome").value.trim() || defaultData.welcome
  };
  localStorage.setItem("forroDeCasaData", JSON.stringify(data));
  renderSiteData();
  $("#adminStatus").textContent = "Alterações salvas neste navegador!";
});
$("#resetAdmin").addEventListener("click", () => {
  localStorage.removeItem("forroDeCasaData");
  renderSiteData();
  $("#editTeacher").value = defaultData.teacher;
  $("#editSchedule").value = defaultData.schedule;
  $("#editPrice").value = defaultData.price;
  $("#editWelcome").value = defaultData.welcome;
  $("#adminStatus").textContent = "Conteúdo demonstrativo restaurado.";
});
renderSiteData();
