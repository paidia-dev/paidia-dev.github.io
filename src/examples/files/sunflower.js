const program = document.querySelector("#sunflower");

for (const slider of document.querySelectorAll(".sliders input"))
  slider.addEventListener("input", () => {
    // The slider has the name of the variable that it sets.
    const line = new RegExp(`^make "${slider.name} .*$`, "m");
    program.value = program.value.replace(line, `make "${slider.name} ${slider.value}`);
    slider.nextElementSibling.textContent = slider.value;
    program.run("run");
  });
