// Some TV browsers don't report deviceMemory. Fall back to platform and frame timing.
export function quality() {
  const select = document.createElement("select");
  select.id = "quality";
  select.ariaLabel = "Kualitas grafis";
  const lowMemory = navigator.deviceMemory > 0 && navigator.deviceMemory <= 2;
  let slow =
    lowMemory ||
    /Smart-?TV|Tizen|Web0S|WebOS|HbbTV|GoogleTV|Android TV|AFT[A-Z]|BRAVIA|MiTV|TV;|Chromecast/i.test(
      navigator.userAgent,
    );
  let start = 0,
    count = 0,
    bad = 0;
  const auto = new Option("", "auto");
  select.add(auto);
  select.add(new Option("Ringan", "lite"));
  select.add(new Option("Penuh", "full"));
  select.value = localStorage.getItem("graphics") || "auto";
  document.querySelector("#weather").before(select);
  function label() {
    auto.text = "Auto · " + (slow ? "Ringan" : "Penuh");
  }
  label();
  select.onchange = () => {
    localStorage.setItem("graphics", select.value);
    start = count = bad = 0;
  };
  return function check(t) {
    if (!slow && select.value === "auto") {
      if (!start || document.hidden || t - start > 3000) {
        start = t;
        count = 0;
      }
      count++;
      if (t - start >= 1500) {
        bad = (count * 1000) / (t - start) < 38 ? bad + 1 : 0;
        if (bad >= 2) {
          slow = true;
          label();
        }
        start = t;
        count = 0;
      }
    }
    return select.value === "lite" || (select.value === "auto" && slow);
  };
}
