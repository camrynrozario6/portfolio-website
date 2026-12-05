/* Photo strip: drifts on its own, follows the mouse (or a finger) when swiped, pauses while hovered */
(function () {
  var box = document.querySelector(".marquee"), track = box && box.querySelector(".marquee-track");
  if (!track) return;
  box.classList.add("is-swipe");
  var still = matchMedia("(prefers-reduced-motion: reduce)");
  var SPEED = 45; /* pixels per second */
  var pending = 0, drift = 1; /* swipe distance still to glide; how much of the auto drift is active */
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
    if (lastX !== null) pending += e.clientX - lastX;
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
    pending -= e.deltaX;
  }, { passive: false });
  box.addEventListener("dragstart", function (e) { e.preventDefault(); });

  requestAnimationFrame(function tick(now) {
    var dt = last === null ? 0 : Math.min(now - last, 50) / 1000;
    last = now;
    /* ease toward the swipe, so it glides and settles instead of jumping */
    var step = still.matches ? pending : pending * (1 - Math.exp(-7 * dt));
    pending -= step;
    if (Math.abs(pending) < 0.05) { step += pending; pending = 0; }
    /* auto drift stops on hover and fades back in gently afterwards */
    drift = hovering || touching || still.matches ? 0 : Math.min(1, drift + dt * 1.5);
    var dx = step - SPEED * dt * drift;
    if (dx) move(dx);
    requestAnimationFrame(tick);
  });
})();
