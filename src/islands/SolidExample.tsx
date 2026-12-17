// The smallest Solid use: `Playground` from `@paidia/solid`, a wrapper of the element,
// with a language and the program it starts with (`defaultValue`).
import { Playground } from "@paidia/solid";

export default function SolidExample() {
  return (
    <Playground
      language="lua"
      defaultValue={'for i = 1, 3 do print(string.rep("*", i)) end\n'}
      label="Solid example"
    />
  );
}
