const $ = (s) => document.querySelector(s);
const nav = $("#nav");
$("#menuToggle").addEventListener("click", () => nav.classList.toggle("open"));
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));
$("#year").textContent = new Date().getFullYear();

const lightbox = $("#lightbox");
function openPhoto(url, title) {
  $("#lightboxImage").src = url;
  $("#lightboxCaption").textContent = title || "";
  lightbox.classList.add("open");
}
function closePhoto() { lightbox.classList.remove("open"); $("#lightboxImage").src = ""; }
$("#closeLightbox").addEventListener("click", closePhoto);
lightbox.addEventListener("click", e => { if (e.target === lightbox) closePhoto(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closePhoto(); });
document.querySelectorAll(".photo-card").forEach(card => card.addEventListener("click", () => openPhoto(card.dataset.full, card.innerText)));

async function loadGallery() {
  try {
    const res = await fetch("/api/gallery");
    if (!res.ok) return;
    const items = await res.json();
    const grid = $("#galleryGrid");
    items.reverse().forEach(item => {
      const button = document.createElement("button");
      button.className = "photo-card";
      const img = document.createElement("img");
      img.src = item.image_url; img.alt = item.title; img.loading = "lazy";
      const caption = document.createElement("span"); caption.textContent = item.title + (item.caption ? " · " + item.caption : "");
      button.append(img, caption);
      button.addEventListener("click", () => openPhoto(item.image_url, caption.textContent));
      grid.prepend(button);
    });
  } catch (_) {}
}
async function loadUpdates() {
  try {
    const res = await fetch("/api/updates");
    if (!res.ok) return;
    const items = await res.json();
    if (!items.length) return;
    const list = $("#updatesList"); list.replaceChildren();
    items.forEach(item => {
      const article = document.createElement("article"); article.className = "update-card";
      const tag = document.createElement("span"); tag.className = "tag"; tag.textContent = new Date(item.created_at + "Z").toLocaleDateString("hi-IN");
      const h = document.createElement("h3"); h.textContent = item.title;
      const p = document.createElement("p"); p.textContent = item.body;
      article.append(tag, h, p); list.append(article);
    });
  } catch (_) {}
}
$("#messageForm").addEventListener("submit", async e => {
  e.preventDefault(); const status = $("#formStatus"); status.textContent = "भेजा जा रहा है…";
  try {
    const res = await fetch("/api/messages", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({name:$("#name").value, message:$("#message").value}) });
    const data = await res.json(); if (!res.ok) throw new Error(data.error || "संदेश नहीं भेजा जा सका");
    status.textContent = "धन्यवाद! आपका संदेश सुरक्षित रूप से जमा हो गया।"; e.target.reset();
  } catch (err) { status.textContent = err.message + " कृपया बाद में फिर कोशिश करें।"; }
});
const adminHeaders = () => ({ "Content-Type":"application/json", "x-admin-password":$("#adminPassword").value });
$("#updateForm").addEventListener("submit", async e => {
  e.preventDefault(); const status = $("#adminStatus");
  try {
    const res = await fetch("/api/admin/updates", {method:"POST",headers:adminHeaders(),body:JSON.stringify({title:$("#updateTitle").value,body:$("#updateBody").value})});
    const data = await res.json(); if (!res.ok) throw new Error(data.error);
    status.textContent = "अपडेट प्रकाशित हो गई।"; e.target.reset(); loadUpdates();
  } catch(err) { status.textContent = err.message || "अपडेट नहीं जुड़ सकी।"; }
});
$("#photoForm").addEventListener("submit", async e => {
  e.preventDefault(); const status = $("#adminStatus");
  try {
    const res = await fetch("/api/admin/gallery", {method:"POST",headers:adminHeaders(),body:JSON.stringify({title:$("#photoTitle").value,image_url:$("#photoUrl").value,caption:$("#photoCaption").value})});
    const data = await res.json(); if (!res.ok) throw new Error(data.error);
    status.textContent = "फोटो गैलरी में जोड़ दी गई। पेज रीफ्रेश करें।"; e.target.reset(); loadGallery();
  } catch(err) { status.textContent = err.message || "फोटो नहीं जुड़ सकी।"; }
});
loadGallery(); loadUpdates();