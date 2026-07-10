/* 日语学习中心 — 点击发音核心脚本 */
(function () {
  "use strict";

  var rateSlow = false;          // 速度：常速 / 慢速
  var jaVoice = null;
  var toastTimer = null;

  function toast(msg) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 1400);
  }

  function pickJaVoice() {
    if (!("speechSynthesis" in window)) return null;
    var vs = window.speechSynthesis.getVoices();
    // 优先日语声音
    var ja = vs.filter(function (v) { return /ja[-_]JP/i.test(v.lang) || /Japanese/i.test(v.name); });
    if (ja.length) return ja[0];
    return null;
  }

  function ensureVoice() {
    if (!("speechSynthesis" in window)) return false;
    if (jaVoice) return true;
    jaVoice = pickJaVoice();
    return !!jaVoice;
  }

  function speak(text) {
    if (!("speechSynthesis" in window)) {
      toast("当前浏览器不支持语音，请用 Chrome / Safari 手机端");
      return;
    }
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = "ja-JP";
    u.rate = rateSlow ? 0.65 : 0.95;
    u.pitch = 1.0;
    ensureVoice();
    if (jaVoice) u.voice = jaVoice;
    u.onerror = function () { toast("发音失败，请检查设备是否安装日语语音"); };
    window.speechSynthesis.speak(u);
  }

  function init() {
    // 速度切换
    var rateBtn = document.getElementById("rateBtn");
    if (rateBtn) {
      rateBtn.addEventListener("click", function () {
        rateSlow = !rateSlow;
        rateBtn.textContent = rateSlow ? "速度: 慢速" : "速度: 常速";
        toast(rateSlow ? "已切换慢速跟读" : "已切回常速");
      });
    }

    // 语音列表异步加载
    if ("speechSynthesis" in window) {
      ensureVoice();
      window.speechSynthesis.onvoiceschanged = function () { ensureVoice(); };
    }

    // 点击发音：整块 .spk 命中 data-text
    document.addEventListener("click", function (e) {
      var spk = e.target.closest(".spk");
      if (!spk) return;
      // 若点到的是按钮，避免重复
      var btn = e.target.closest(".speak");
      var text = spk.getAttribute("data-text");
      if (text) speak(text);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // 桌面端：选中文字也能发音
  document.addEventListener("mouseup", function () {
    if (!("speechSynthesis" in window)) return;
    var sel = window.getSelection();
    if (sel && sel.toString().trim().length > 0 && /[぀-ヿ]/.test(sel.toString())) {
      // 仅在未点击按钮时触发，避免和点击发音冲突
      if (!document.querySelector(".speak:hover")) speak(sel.toString().trim());
    }
  });
})();
