/** Join form without a form service: opens the visitor's email app with the message filled in. */
export function setUpForm(): void {
  const form = document.querySelector<HTMLFormElement>("form[data-email]");
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const body = [...data].map(([name, value]) => `${name}: ${String(value)}`).join("\r\n");
    const subject = `BRUDHI website: ${String(data.get("Type of Interest"))}`;
    location.href = `mailto:${form.dataset["email"]}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}
