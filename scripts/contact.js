/* Contact form handler (static hosting friendly).
   - If the form's action points to a real Formspree form, the message is sent with fetch() and the
     visitor gets a success / error toast.
   - If it still says YOUR_FORM_ID, it falls back to opening the visitor's email app with the message
     pre-filled, so the form works from day one. */
(function () {
  "use strict";

  var form = document.getElementById("contact-form");
  var toast = document.getElementById("contact-toast");
  if (!form || !toast) return;

  var btn = form.querySelector(".send-btn");
  var btnText = btn.querySelector(".btn-text");
  var btnIcon = btn.querySelector(".btn-icon i");
  var toastIcon = toast.querySelector("i");
  var toastText = toast.querySelector(".toast-text");
  var hideTimer = null;
  var sending = false;

  function showToast(type, message) {
    clearTimeout(hideTimer);
    toast.classList.remove("is-error", "is-visible");
    if (type === "error") toast.classList.add("is-error");
    toastIcon.className = "fas " + (type === "error" ? "fa-exclamation-circle" : type === "info" ? "fa-envelope-open-text" : "fa-check-circle");
    toastText.textContent = message;
    toast.hidden = false;
    void toast.offsetWidth;                       // restart the transition
    toast.classList.add("is-visible");
    hideTimer = setTimeout(hideToast, type === "error" ? 8000 : 6000);
  }

  function hideToast() {
    toast.classList.remove("is-visible");
    hideTimer = setTimeout(function () { toast.hidden = true; }, 350);
  }
  toast.addEventListener("click", hideToast);

  function setSending(on) {
    sending = on;
    btn.disabled = on;
    btnText.textContent = on ? "Sending..." : "Send Message";
    btnIcon.className = "fas " + (on ? "fa-spinner fa-spin" : "fa-paper-plane");
  }

  function isConfigured(action) {
    if (action.indexOf("YOUR_FORM_ID") > -1) return false;
    if (/^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(action)) return true;
    // Web3Forms needs the public access key inside the form
    return action === "https://api.web3forms.com/submit" && !!form.querySelector('input[name="access_key"]');
  }

  function sendWithMailto(data) {
    var to = form.getAttribute("data-mailto");
    var body = data.get("message") + "\n\n-- \n" + data.get("name") + " (" + data.get("email") + ")";
    window.location.href = "mailto:" + to +
      "?subject=" + encodeURIComponent(data.get("subject")) +
      "&body=" + encodeURIComponent(body);
    showToast("info", "Opening your email app with the message ready to send. Your text is kept here in case it does not open.");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (sending) return;
    if (!form.checkValidity()) { form.reportValidity(); return; }

    var data = new FormData(form);
    var spam = data.get("_gotcha");
    data.delete("_gotcha");

    // honeypot: bots fill the hidden field. Pretend it worked and do nothing.
    if (spam) { form.reset(); showToast("success", "Thanks! Your message has been sent."); return; }

    var action = form.getAttribute("action") || "";
    if (!isConfigured(action)) { sendWithMailto(data); return; }

    setSending(true);
    fetch(action, { method: "POST", body: data, headers: { Accept: "application/json" } })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (j) {
          // Formspree: HTTP 200. Web3Forms: HTTP 200 + {success: true}
          var ok = res.ok && j.success !== false;
          if (ok) {
            form.reset();
            showToast("success", "Thanks! Your message has been sent. I'll reply as soon as I can.");
            return;
          }
          var msg = j.message || (j.errors && j.errors.length ? j.errors.map(function (x) { return x.message; }).join(", ") : "");
          throw new Error(msg || "Server error");
        });
      })
      .catch(function () {
        showToast("error", "Sorry, the message could not be sent. Please try again, or email me directly at " + form.getAttribute("data-mailto") + ".");
      })
      .then(function () { setSending(false); });
  });
})();
