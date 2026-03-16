
document.getElementById("authForm").onsubmit = (e) => {
  e.preventDefault();
  const btn = document.getElementById("submitBtn");
  const originalText = btn.innerText;

  btn.innerText = "Verifying...";
  btn.classList.add("btn-loading");

  setTimeout(() => {
    btn.innerText = "Success";
    btn.style.backgroundColor = "#10b981";
    btn.style.color = "#fff";

    setTimeout(() => {
      window.location.href = "index.html";
    }, 800);
  }, 1000);
};
