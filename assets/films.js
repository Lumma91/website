/* Opens a reel or a YouTube testimonial only after a click. */
(function () {
  var dialog = document.getElementById("player");
  var slot = document.getElementById("player-slot");
  var label = document.getElementById("player-label");
  if (!dialog || !slot) return;

  function open(kind, src, title) {
    slot.replaceChildren();
    if (label) label.textContent = title || "LUMMA";
    if (kind === "youtube") {
      var frame = document.createElement("iframe");
      frame.src = "https://www.youtube-nocookie.com/embed/" + src + "?autoplay=1&rel=0";
      frame.title = title || "LUMMA";
      frame.allow = "autoplay; encrypted-media; picture-in-picture";
      frame.allowFullscreen = true;
      slot.appendChild(frame);
    } else {
      var video = document.createElement("video");
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.src = src;
      slot.appendChild(video);
    }
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }

  document.querySelectorAll("[data-player]").forEach(function (node) {
    node.addEventListener("click", function () {
      open(node.getAttribute("data-player"), node.getAttribute("data-src"), node.getAttribute("data-title"));
    });
  });

  dialog.addEventListener("close", function () { slot.replaceChildren(); });
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog && typeof dialog.close === "function") dialog.close();
  });
})();
