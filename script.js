(function () {
  var $ = function (id) {
    return document.getElementById(id);
  };
  var inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
  var money = function (n) {
    return "₹" + inr.format(Math.round(n));
  };

  var LIMITS = {
    amount: { min: 10000, max: 100000000 }, // ₹10,000 to ₹10 crore typed; slider stops at ₹1 crore
    rate: { min: 0.1, max: 60 },
    months: { min: 1, max: 480 }, // up to 40 years
  };

  var state = { amount: 500000, rate: 10.5, tenure: 5, unit: "years" };

  function tenureMonths() {
    return state.unit === "years" ? state.tenure * 12 : state.tenure;
  }

  // Standard reducing-balance EMI: P * r * (1+r)^n / ((1+r)^n - 1)
  function calcEmi(p, annualRate, n) {
    var r = annualRate / 12 / 100;
    if (r === 0) return p / n;
    var f = Math.pow(1 + r, n);
    return (p * r * f) / (f - 1);
  }

  function setError(field, msg) {
    $("err-" + field).textContent = msg || "";
    $("box-" + field).classList.toggle("invalid", !!msg);
  }

  function validate() {
    var ok = true;
    var m = tenureMonths();
    if (
      !(state.amount >= LIMITS.amount.min && state.amount <= LIMITS.amount.max)
    ) {
      setError("amount", "Enter an amount between ₹10,000 and ₹10 crore.");
      ok = false;
    } else setError("amount");
    if (!(state.rate >= LIMITS.rate.min && state.rate <= LIMITS.rate.max)) {
      setError("rate", "Enter a rate between 0.1% and 60%.");
      ok = false;
    } else setError("rate");
    if (
      !(state.tenure > 0) ||
      !(m >= LIMITS.months.min && m <= LIMITS.months.max)
    ) {
      setError(
        "tenure",
        state.unit === "years"
          ? "Enter 1 to 40 years."
          : "Enter 1 to 480 months.",
      );
      ok = false;
    } else setError("tenure");
    return ok;
  }

  function clearResults() {
    ["emi", "r-principal", "r-interest", "r-total"].forEach(function (id) {
      $(id).textContent = "–";
    });
    $("emi-sub").innerHTML = "&nbsp;";
    $("bar-p").style.width = "0%";
    $("bar-i").style.width = "0%";
    $("schedule").innerHTML = "";
  }

  function renderSchedule(p, rate, n, emi) {
    var r = rate / 12 / 100,
      bal = p,
      rows = "";
    var yPrin = 0,
      yInt = 0;
    for (var k = 1; k <= n; k++) {
      var interest = bal * r;
      var principal = Math.min(emi - interest, bal);
      bal = Math.max(bal - principal, 0);
      yPrin += principal;
      yInt += interest;
      if (k % 12 === 0 || k === n) {
        rows +=
          "<tr><td>" +
          Math.ceil(k / 12) +
          "</td><td>" +
          money(yPrin) +
          "</td><td>" +
          money(yInt) +
          "</td><td>" +
          money(bal) +
          "</td></tr>";
        yPrin = 0;
        yInt = 0;
      }
    }
    $("schedule").innerHTML = rows;
  }

  function render() {
    if (!validate()) {
      clearResults();
      return;
    }
    var n = tenureMonths();
    var emi = calcEmi(state.amount, state.rate, n);
    var total = emi * n;
    var interest = total - state.amount;

    $("emi").textContent = money(emi);
    $("emi-sub").textContent = "for " + n + " month" + (n === 1 ? "" : "s");
    $("r-principal").textContent = money(state.amount);
    $("r-interest").textContent = money(interest);
    $("r-total").textContent = money(total);
    var pPct = (state.amount / total) * 100;
    $("bar-p").style.width = pPct + "%";
    $("bar-i").style.width = 100 - pPct + "%";
    renderSchedule(state.amount, state.rate, n, emi);
  }

  function syncTenureRange() {
    var r = $("tenure-range");
    if (state.unit === "years") {
      r.min = 1;
      r.max = 30;
      r.step = 1;
      $("t-min").textContent = "1 year";
      $("t-max").textContent = "30 years";
    } else {
      r.min = 6;
      r.max = 360;
      r.step = 1;
      $("t-min").textContent = "6 months";
      $("t-max").textContent = "360 months";
    }
    r.value = Math.min(Math.max(state.tenure, +r.min), +r.max);
  }

  function syncInputs(except) {
    if (except !== "amount") {
      $("amount").value = isNaN(state.amount) ? "" : inr.format(state.amount);
    }
    $("amount-range").value = Math.min(state.amount || 0, 10000000);
    if (except !== "rate") {
      $("rate").value = isNaN(state.rate) ? "" : state.rate;
    }
    $("rate-range").value = state.rate || 0;
    if (except !== "tenure") {
      $("tenure").value = isNaN(state.tenure) ? "" : state.tenure;
    }
    $("tenure-range").value = state.tenure || 0;
  }

  // Text inputs
  $("amount").addEventListener("input", function (e) {
    state.amount = parseInt(e.target.value.replace(/[^\d]/g, ""), 10);
    syncInputs("amount");
    render();
  });
  $("amount").addEventListener("blur", function () {
    syncInputs();
  });

  $("rate").addEventListener("input", function (e) {
    state.rate = parseFloat(e.target.value);
    syncInputs("rate");
    render();
  });
  $("rate").addEventListener("blur", function () {
    syncInputs();
  });

  $("tenure").addEventListener("input", function (e) {
    state.tenure = parseInt(e.target.value.replace(/[^\d]/g, ""), 10);
    syncInputs("tenure");
    render();
  });
  $("tenure").addEventListener("blur", function () {
    syncInputs();
  });

  // Sliders
  $("amount-range").addEventListener("input", function (e) {
    state.amount = +e.target.value;
    syncInputs();
    render();
  });
  $("rate-range").addEventListener("input", function (e) {
    state.rate = +e.target.value;
    syncInputs();
    render();
  });
  $("tenure-range").addEventListener("input", function (e) {
    state.tenure = +e.target.value;
    syncInputs();
    render();
  });

  // Years / months toggle: keep the same loan length when switching
  function setUnit(unit) {
    if (unit === state.unit) return;
    if (!isNaN(state.tenure)) {
      state.tenure =
        unit === "months"
          ? state.tenure * 12
          : Math.max(1, Math.round(state.tenure / 12));
    }
    state.unit = unit;
    $("u-years").setAttribute("aria-pressed", unit === "years");
    $("u-months").setAttribute("aria-pressed", unit === "months");
    syncTenureRange();
    syncInputs();
    render();
  }
  $("u-years").addEventListener("click", function () {
    setUnit("years");
  });
  $("u-months").addEventListener("click", function () {
    setUnit("months");
  });

  syncTenureRange();
  syncInputs();
  render();
})();
