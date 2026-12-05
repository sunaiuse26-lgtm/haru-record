// 하루 기록장 - 백업하기 / 불러오기
(function () {
  var KEY = "haru-records-v1";

  // 브라우저가 기록을 함부로 지우지 않도록 요청
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}

  function readRecords() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; }
  }

  function countRecords(obj) {
    var n = 0;
    for (var k in obj) {
      var r = obj[k];
      if (r && ((r.exercise_content || "").trim() || (r.health_content || "").trim())) n++;
    }
    return n;
  }

  function today() {
    var d = new Date();
    var p = function (x) { return (x < 10 ? "0" : "") + x; };
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }

  function doBackup() {
    var data = readRecords();
    if (countRecords(data) === 0) { alert("아직 백업할 기록이 없어요."); return; }
    var payload = { app: "haru-record", version: 1, saved_at: new Date().toISOString(), records: data };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "haru-backup-" + today() + ".json";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1000);
    var n = countRecords(data);
    setTimeout(function () { alert("기록 " + n + "개를 백업 파일로 저장했어요.\n'다운로드' 폴더에서 찾을 수 있어요."); }, 300);
  }

  function doRestore(file) {
    var reader = new FileReader();
    reader.onload = function () {
      var incoming;
      try {
        var parsed = JSON.parse(reader.result);
        incoming = parsed && parsed.records ? parsed.records : parsed;
        if (!incoming || typeof incoming !== "object" || Array.isArray(incoming)) throw 0;
      } catch (e) {
        alert("하루 기록장 백업 파일이 아닌 것 같아요. 파일을 다시 확인해 주세요.");
        return;
      }
      var n = countRecords(incoming);
      if (n === 0) { alert("이 파일에는 기록이 없어요."); return; }
      if (!confirm("백업 파일의 기록 " + n + "개를 불러올까요?\n지금 있는 기록은 그대로 두고, 같은 날짜는 백업 파일 내용으로 바뀌어요.")) return;
      var current = readRecords();
      for (var k in incoming) current[k] = incoming[k];
      localStorage.setItem(KEY, JSON.stringify(current));
      alert("불러오기 완료! 화면을 새로 고칠게요.");
      location.reload();
    };
    reader.readAsText(file);
  }

  function build() {
    var css = document.createElement("style");
    css.textContent =
      ".haru-backup{width:min(100%,760px);margin:-40px auto 0;padding:0 16px 48px}" +
      ".haru-backup-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:16px;display:flex;flex-wrap:wrap;align-items:center;gap:12px}" +
      ".haru-backup-text{flex:1 1 200px}" +
      ".haru-backup-text strong{display:block;font-size:15px;color:#171717}" +
      ".haru-backup-text span{font-size:13px;color:#737373}" +
      ".haru-backup-btns{display:flex;gap:8px}" +
      ".haru-backup button{border:1px solid #e5e7eb;background:#fff;color:#171717;border-radius:10px;padding:9px 14px;font-size:14px;font-weight:600}" +
      ".haru-backup button.primary{background:#4f46e5;border-color:#4f46e5;color:#fff}";
    document.head.appendChild(css);

    var wrap = document.createElement("section");
    wrap.className = "haru-backup";
    wrap.innerHTML =
      '<div class="haru-backup-card">' +
      '<div class="haru-backup-text"><strong>기록 백업</strong><span>가끔 백업해 두면 폰을 바꾸거나 데이터가 지워져도 다시 불러올 수 있어요.</span></div>' +
      '<div class="haru-backup-btns"><button type="button" class="primary" data-act="backup">백업하기</button><button type="button" data-act="restore">불러오기</button></div>' +
      "</div>";
    var input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.style.display = "none";
    input.addEventListener("change", function () { if (input.files[0]) doRestore(input.files[0]); input.value = ""; });
    wrap.appendChild(input);
    wrap.querySelector('[data-act="backup"]').addEventListener("click", doBackup);
    wrap.querySelector('[data-act="restore"]').addEventListener("click", function () { input.click(); });
    document.body.appendChild(wrap);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
