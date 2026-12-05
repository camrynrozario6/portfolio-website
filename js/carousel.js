/* Photo strip: drifts on its own, follows the mouse (or a finger) when swiped, pauses while hovered */
(function () {
  var box = document.querySelector(".marquee"), track = box && box.querySelector(".marquee-track");
  if (!track) return;
  box.classList.add("is-swipe");
  var still = matchMedia("(prefers-reduced-motion: reduce)");
  var SPEED = 45; /* pixels per second */
  var x = 0, hovering = false, touching = false, lastX = null, last = null;

  function loopWidth() { /* width of one copy of the photo list, including its trailing gap */
    return (track.scrollWidth + (parseFloat(getComputedStyle(track).columnGap) || 0)) / 2;
  }
  function move(dx) {
    var w = loopWidth();
    if (!w) return;
    x = ((x + dx) % w - w) % w; /* always within (-w, 0] so the loop is seamless both ways */
    track.style.transform = "translate3d(" + x + "px,0,0)";
  }

  box.addEventListener("pointerenter", function (e) {
    if (e.pointerType === "mouse") { hovering = true; lastX = e.clientX; }
  });
  box.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse") { touching = true; lastX = e.clientX; }
  });
  box.addEventListener("pointermove", function (e) {
    if (e.pointerType === "mouse") hovering = true;
    else if (!touching) return;
    if (lastX !== null) move(e.clientX - lastX);
    lastX = e.clientX;
  });
  ["pointerleave", "pointerup", "pointercancel"].forEach(function (type) {
    box.addEventListener(type, function (e) {
      if (e.pointerType === "mouse" && type === "pointerup") return;
      hovering = touching = false; lastX = null;
    });
  });
  /* sideways trackpad or mouse-wheel swipes */
  box.addEventListener("wheel", function (e) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; /* leave normal page scrolling alone */
    e.preventDefault();
    move(-e.deltaX);
  }, { passive: false });
  box.addEventListener("dragstart", function (e) { e.preventDefault(); });

  requestAnimationFrame(function tick(now) {
    var dt = last === null ? 0 : Math.min(now - last, 50) / 1000;
    last = now;
    if (!hovering && !touching && !still.matches) move(-SPEED * dt);
    requestAnimationFrame(tick);
  });
})();
