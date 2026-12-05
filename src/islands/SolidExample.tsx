// The smallest Solid use: one playground component with a language and code.
import { Playground } from "paidia/solid";

export default function SolidExample() {
  return (
    <Playground
      language="lua"
      code={'for i = 1, 3 do print(string.rep("*", i)) end\n'}
      label="Solid example"
    />
  );
}
