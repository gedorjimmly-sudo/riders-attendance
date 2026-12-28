import { appRoot } from "@prisma/composer";
import { variable, serviceOrigin } from "@prisma/composer-prisma-cloud";
import { postgres, dataContract } from "@prisma/composer-prisma-cloud/orm";
import service from "./service.mjs";
import contractJson from "./src/prisma/contract.json" with { type: "json" };

export default appRoot("jolly-cerulean-beluga", ({ provision }) => {
  const nextAuthSecret = provision(variable.secret({ name: "NEXTAUTH_SECRET" })); // Signs next-auth session cookies.
  const db = provision(
    postgres({
      name: "db",
      contract: dataContract(contractJson),
      config: "./prisma.config.ts",
      targetRef: "@contract",
    }),
  );
  provision(service, {
    deps: { db },
    input: {
      NEXTAUTH_SECRET: nextAuthSecret,
      NEXTAUTH_URL: serviceOrigin("jolly-cerulean-beluga.web"),
    },
  });
});
