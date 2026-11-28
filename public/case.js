const labels = [...document.querySelectorAll("[data-fr]")];
const language = document.getElementById("case-lang");
labels.forEach(label => { label.dataset.en = label.textContent; });
function selectLanguage(french) {
  document.documentElement.lang = french ? "fr" : "en";
  labels.forEach(label => {label.textContent = french ? label.dataset.fr : label.dataset.en;});
  language.textContent = french ? "EN" : "FR";
  language.setAttribute("aria-label", french ? "Switch to English" : "Switch to French");
}
document.body.classList.toggle("dark", localStorage.getItem("aayu-theme") === "dark");
selectLanguage(localStorage.getItem("aayu-language") === "fr");
language.onclick = () => {
  const french = document.documentElement.lang !== "fr";
  localStorage.setItem("aayu-language", french ? "fr" : "en");
  selectLanguage(french);
};
