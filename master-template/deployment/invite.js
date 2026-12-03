(() => {
  const token = new URLSearchParams(location.hash.slice(1)).get("invite");
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return;
  history.replaceState(null, "", location.pathname);
  const status = document.querySelector("#invite-status");
  const retry = document.querySelector("#invite-retry");
  async function open() {
    retry.hidden = true;
    status.textContent = "جارٍ فتح المعاينة الخاصة…";
    try {
      const response = await fetch("/session",{method:"POST",body:token,credentials:"same-origin",cache:"no-store"});
      if (response.status === 204) { location.replace("/"); return; }
      if (response.status === 403 || response.status === 503) {
        status.textContent = "انتهت صلاحية الدعوة أو أُلغيت.";
        return;
      }
    } catch {}
    status.textContent = "تعذّر الاتصال. أعد المحاولة.";
    retry.hidden = false;
  }
  retry.addEventListener("click",open);
  open();
})();
