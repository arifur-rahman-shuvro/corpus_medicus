// Loaded in <head> before first paint. Stored choice wins; otherwise the device setting applies.
(function () {
  var key = 'cm:theme';
  var root = document.documentElement;
  function read() {
    try {
      var v = localStorage.getItem(key);
      return v === 'light' || v === 'dark' ? v : 'system';
    } catch (e) {
      return 'system';
    }
  }
  function apply(choice) {
    if (choice === 'system') delete root.dataset.theme;
    else root.dataset.theme = choice;
  }
  apply(read());
  document.addEventListener('DOMContentLoaded', function () {
    var inputs = document.querySelectorAll('input[name="theme"]');
    if (!inputs.length) return;
    var current = read();
    inputs.forEach(function (input) {
      input.checked = input.value === current;
      input.addEventListener('change', function () {
        apply(input.value);
        try {
          localStorage.setItem(key, input.value);
        } catch (e) {
          /* storage blocked: the choice lasts for this page only */
        }
      });
    });
    var group = document.getElementById('theme-choice');
    if (group) group.hidden = false;
  });
})();
