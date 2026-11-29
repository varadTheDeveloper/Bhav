// Year in footer
document.getElementById("year").textContent = new Date().getFullYear();

// Lightbox for gallery photos
const box = document.getElementById("lightbox");
const boxImg = box.querySelector("img");
const boxCap = box.querySelector(".lightbox__caption");

document.querySelectorAll(".tile").forEach((tile) => {
  tile.addEventListener("click", () => {
    boxImg.src = tile.dataset.full;
    boxImg.alt = tile.querySelector("img").alt;
    boxCap.textContent = tile.dataset.caption || "";
    box.showModal();
  });
});
box.querySelector(".lightbox__close").addEventListener("click", () => box.close());
box.addEventListener("click", (e) => { if (e.target === box) box.close(); });

// Only one video plays at a time
const videos = document.querySelectorAll("video");
videos.forEach((v) =>
  v.addEventListener("play", () => videos.forEach((o) => o !== v && o.pause()))
);

// Fade sections in on scroll
if ("IntersectionObserver" in window) {
  const els = document.querySelectorAll(".card, .tile, .video, .why > div, .contact__card");
  els.forEach((el) => el.classList.add("reveal"));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -40px 0px" });
  els.forEach((el) => io.observe(el));
}
