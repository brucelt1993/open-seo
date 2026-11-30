import { beforeAll } from "vitest";

beforeAll(async () => {
  const [{ registerMessages }, { enMessages }] = await Promise.all([
    import("./core"),
    import("./messages/en"),
  ]);
  registerMessages("en", enMessages);
});
