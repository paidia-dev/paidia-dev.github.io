# What is built again when the compiler changes: the path of a
# derivation is a hash of all its inputs.
let
  build =
    name: inputs:
    derivation {
      inherit name inputs;
      system = "x86_64-linux";
      builder = "/bin/sh";
    };

  release = compiler: rec {
    source = build "source" "src/";
    icons = build "icons" "icons/";
    manual = build "manual" "${source}";
    library = build "library" "${source} ${compiler}";
    program = build "program" "${library} ${icons}";
    installer = build "installer" "${program} ${manual}";
  };

  old = release "gcc 15";
  new = release "gcc 16";
  compare = name: drv: if drv == old.${name} then "kept" else "rebuilt";
in
new // { changes = builtins.mapAttrs compare new; }
