const program = document.querySelector("#savings");
let started = false; // The first run is the reader's press: it downloads Python.
program.addEventListener("playground-items", () => {
  started = true;
});

for (const slider of document.querySelectorAll(".sliders input"))
  slider.addEventListener("input", () => {
    // The slider has the name of the variable that it sets.
    const line = new RegExp(`^${slider.name} = .*$`, "m");
    program.value = program.value.replace(line, `${slider.name} = ${slider.value}`);
    slider.nextElementSibling.textContent = slider.value;
    if (started) program.run("run");
  });
